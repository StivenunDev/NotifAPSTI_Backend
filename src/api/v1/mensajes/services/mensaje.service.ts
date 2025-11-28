import { Injectable, NotFoundException, InternalServerErrorException,Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Mensaje } from '../entities/mensaje.entity';
import { Repository , DataSource, In} from 'typeorm';
import { AdjuntoMensaje } from '../entities/adjunto_mensaje.entity';
import { DespachoMensaje } from '../entities/despacho_mensaje.entity';
import { LogEntrega } from '../entities/log_entrega.entity';


import { CreateMensajeDto } from '../dtos/mensaje_dto/create-mensaje.dto';
import { PlantillaMensajeService } from './plantilla_mensaje.service';
import { AdjuntoMensajeService } from './adjunto_mensaje.service';
import { DespachoMensajeService } from './despacho_mensaje.service';
import { DestinoMensajeService } from './destino_mensaje.service';
import { EstadoMensaje } from '../dtos/mensaje_dto/historial-mensaje.dto';
import { EstadoDespacho } from '../dtos/despacho_mensaje_dto/create-despacho_mensaje.dto';



import { DestinoMensaje } from '../entities/destino_mensaje.entity';



import { FirebaseService } from '../../common/firebase/firebase.service';
import { DispositivoService } from '../../dispositivo/dispositivo.service';
import { find } from 'rxjs';

@Injectable()
export class MensajeService {

    private readonly logger = new Logger(MensajeService.name);

    constructor(
        @InjectRepository(Mensaje)
        private readonly mensajeRepository: Repository<Mensaje>,

        @InjectRepository(AdjuntoMensaje)
        private readonly adjuntoRepository: Repository<AdjuntoMensaje>,
        private readonly dataSource: DataSource,

        @InjectRepository(DespachoMensaje) private despachoRepo: Repository<DespachoMensaje>,
        @InjectRepository(LogEntrega) private logRepo: Repository<LogEntrega>,

        private readonly plantillaService: PlantillaMensajeService,
        private readonly adjuntoService: AdjuntoMensajeService,
        private readonly despachoService: DespachoMensajeService,
        private readonly destinoService: DestinoMensajeService,
        private readonly firebaseService: FirebaseService,
        private readonly dispositivoService: DispositivoService,
    ) {}


    async createMensaje(createDto: CreateMensajeDto) {
        this.logger.log('Iniciando creación de notificación...');

        let titulo = createDto.titulo;
        let cuerpo = createDto.cuerpo;

        if (createDto.plantillaId) {
        const plantilla = await this.plantillaService.findOne(createDto.plantillaId);
        titulo = createDto.titulo ?? plantilla.tituloTemplate ?? '';
        cuerpo = createDto.cuerpo ?? plantilla.cuerpoTemplate ?? '';
        }



        const adminId = createDto.adminId ;
        if (!adminId) {
        // Opcional: Lanzas un error si se te olvida enviarlo en Postman
        throw new InternalServerErrorException('Se requiere un adminId para enviar la notificación');
        }

        const queryRunner = this.dataSource.createQueryRunner();
        await queryRunner.connect();
        await queryRunner.startTransaction();

        try {
        // 2.a. Crear el Mensaje
        this.logger.log('Creando entidad Mensaje...');
        const nuevoMensaje = queryRunner.manager.create(Mensaje, {
            titulo: titulo,
            cuerpo: cuerpo,
            plantillaId: createDto.plantillaId ?? undefined,
            
            // --- CAMBIO AQUÍ ---
            adminId: adminId, // Usamos adminId en lugar de creadoPor
            // --- FIN CAMBIO ---

            estado: EstadoMensaje.PUBLICADO,
            publico: createDto.enviarATodos,
            canalesPreferidos: createDto.canales, // Asegúrate que tu entidad use 'json' o 'simple-array'
        });
        const mensajeGuardado = await queryRunner.manager.save(nuevoMensaje);

        // 2.b. Crear el Despacho
        this.logger.log('Creando entidad DespachoMensaje...');
        const nuevoDespacho = queryRunner.manager.create(DespachoMensaje, {
            mensajeId: mensajeGuardado.id,
            canales: createDto.canales,
            programadoPara: createDto.programadoPara ?? undefined,
            estado: EstadoDespacho.PROGRAMADO,
            enviarATodos: createDto.enviarATodos,
            
            // --- CAMBIO AQUÍ ---
            adminId: adminId, // Usamos adminId en lugar de creadoPor
            // --- FIN CAMBIO ---
            
            filtrosMetadata: null,
        });
        await queryRunner.manager.save(nuevoDespacho);

        // 2.c. Crear los Destinos (si no es para todos)
        if (!createDto.enviarATodos) {
            const destinosACrear: Partial<DestinoMensaje>[] = [];

            (createDto.carreraIds ?? []).forEach((carreraId) => {
            destinosACrear.push({
                mensajeId: mensajeGuardado.id,
                carreraId: carreraId,
                cicloId: null,
            });
            });

            (createDto.cicloIds ?? []).forEach((cicloId) => {
            destinosACrear.push({
                mensajeId: mensajeGuardado.id,
                carreraId: null,
                cicloId: cicloId,
            });
            });

            if (destinosACrear.length > 0) {
            this.logger.log(`Creando ${destinosACrear.length} destinos...`);
            const destinos = queryRunner.manager.create(
                DestinoMensaje,
                destinosACrear,
            );
            await queryRunner.manager.save(destinos);
            }
        }

        // 2.d. (Opcional) Vincular Adjuntos
        if (createDto.adjuntoIds && createDto.adjuntoIds.length > 0) {
            await queryRunner.manager.update(
            AdjuntoMensaje,
            { id: In(createDto.adjuntoIds) },
            { mensajeId: mensajeGuardado.id },
            );
        }

        await queryRunner.commitTransaction();
        this.logger.log(`Notificación ${mensajeGuardado.id} creada exitosamente.`);

        // Paso 1: Determinar los IDs de los estudiantes destinatarios
        let estudiantesIds: number[] = [];

        if (createDto.enviarATodos) {
            // Si es a todos, buscamos todos los estudiantes activos que tengan consentimiento push
            // Necesitarás inyectar el Repositorio de Estudiantes o usar un servicio para esto
            // Ejemplo conceptual:
            // estudiantesIds = await this.estudianteService.findAllActiveIds();
            this.logger.warn('El envío a TODOS requiere implementar la búsqueda de todos los IDs.');
        } else {
            // Si es por filtros (Carrera/Ciclo) o por selección manual
            if (createDto.estudiantesIds && createDto.estudiantesIds.length > 0) {
                // Caso A: La App envió IDs específicos
                estudiantesIds = createDto.estudiantesIds.map(Number);
            } else {
                // Caso B: La App envió filtros (Carrera/Ciclo)
                // Tienes que buscar qué estudiantes pertenecen a esas carreras/ciclos
                // usando el servicio de Matriculas o Estudiantes.
                // estudiantesIds = await this.estudianteService.findIdsByFilters(createDto.carreraIds, createDto.cicloIds);
                this.logger.warn('El envío por FILTROS requiere buscar los IDs en la tabla Matrículas.');
            }
        }

        // Paso 2: Llamar a la función de envío si hay destinatarios
        if (estudiantesIds.length > 0) {
            // Ejecutamos el envío de forma asíncrona (sin await) para responder rápido a la App
            // O con await si quieres que la App espere a que Firebase confirme
            this.enviarA_FCM(mensajeGuardado, estudiantesIds); 
        } else {
            this.logger.log('No se detectaron destinatarios para envío Push inmediato.');
        }



        return mensajeGuardado;

        } catch (err) {
        this.logger.error('Error durante la transacción, revirtiendo...', err.stack);
        await queryRunner.rollbackTransaction();
        throw new InternalServerErrorException(
            'No se pudo crear la notificación',
            err.message,
        );
        } finally {
        await queryRunner.release();
        }
    }




    
        /**
     * Método privado para ejecutar el envío a Firebase FCM.
     * Ahora delega la búsqueda de tokens a quien corresponde.
     */
    private async enviarA_FCM(mensaje: Mensaje, destinatariosIds: number[]) {
        this.logger.log(`Iniciando proceso de envío FCM para mensaje ${mensaje.id}...`);

        // 1. Pedir los tokens al experto (DispositivoService)
        const tokens = await this.dispositivoService.findActiveTokensByStudentIds(destinatariosIds);

        if (tokens.length === 0) {
            this.logger.warn('No se encontraron dispositivos activos para los destinatarios seleccionados.');
            return;
        }

        // --- CAMBIO AQUÍ: Recargar mensaje para obtener adjuntos ---
        // Usamos mensajeService.findOne porque ya trae la relación 'adjuntos'
        const mensajeCompleto = await this.findOne(mensaje.id);
        
        let cuerpoNotificacion = mensajeCompleto.cuerpo;

        // Si tiene adjuntos, agregamos sus nombres al final del cuerpo
        if (mensajeCompleto.adjuntos && mensajeCompleto.adjuntos.length > 0) {
            const listaNombres = mensajeCompleto.adjuntos
                .map((a) => a.nombreOriginal)
                .join(', ');
            
            // Agregamos un salto de línea y el texto (puedes usar emojis para resaltar)
            cuerpoNotificacion += `\n\n📎 Adjuntos: ${listaNombres}`;
        }

        this.logger.log(`Se encontraron ${tokens.length} tokens para envío.`);

        // 2. Construir el Payload (El mensaje que llega al celular)
        const payload = {
            notification: {
                title: mensajeCompleto.titulo,
                body: cuerpoNotificacion,
            },
            data: {
                mensajeId: mensaje.id.toString(),
                tipo: 'informativo', // Puedes agregar metadatos extra
            }
        };

        // 3. Enviar usando el servicio de infraestructura (FirebaseService)
        try {
            const respuesta = await this.firebaseService.getMessaging().sendEachForMulticast({
                tokens: tokens,
                notification: payload.notification,
                data: payload.data,
            });

            this.logger.log(`Resultado FCM: ${respuesta.successCount} enviados, ${respuesta.failureCount} fallidos.`);
            
            // (Opcional: Aquí podrías iterar 'respuesta.responses' para ver cuáles tokens fallaron
            // y llamar a dispositivoService.deregisterDevice(token) si el error es "NotRegistered")

        } catch (error) {
            this.logger.error('Error crítico enviando a FCM:', error);
        }
    }




    async findAll(): Promise<Mensaje[]> {
        return this.mensajeRepository.find({
        relations: ['plantilla', 'adjuntos', 'despachos'], // Incluimos relaciones útiles
        order: { creadoEn: 'DESC' } // Ordenar por fecha si tienes ese campo
        });
    }

    async findOne(id: number): Promise<Mensaje> {
        const mensaje = await this.mensajeRepository.findOne({
        where: { id},
        relations: ['plantilla', 'adjuntos', 'despachos', 'destinos'],
        });

        if (!mensaje) {
        throw new NotFoundException(`Mensaje con ID ${id} no encontrado`);
        }
        return mensaje;
    }





}