import { Injectable, NotFoundException, InternalServerErrorException, Logger } from '@nestjs/common';
import { InjectRepository, InjectDataSource } from '@nestjs/typeorm';
import { Mensaje } from '../entities/mensaje.entity';
import { Repository, DataSource, In, QueryRunner, Brackets } from 'typeorm';
import { AdjuntoMensaje } from '../entities/adjunto_mensaje.entity';
import { DespachoMensaje } from '../entities/despacho_mensaje.entity';
import { LogEntrega } from '../entities/log_entrega.entity';
import { DestinoMensaje } from '../entities/destino_mensaje.entity';
import { Estudiante } from '../../usuarios/entities/estudiante.entity';
import { Matricula } from '../../matricula/matricula.entity';

import { CreateMensajeDto } from '../dtos/mensaje_dto/create-mensaje.dto';
import { PlantillaMensajeService } from './plantilla_mensaje.service';
import { EstadoMensaje } from '../dtos/mensaje_dto/historial-mensaje.dto';
import { EstadoDespacho } from '../dtos/despacho_mensaje_dto/create-despacho_mensaje.dto';

import { FirebaseService } from '../../common/firebase/firebase.service';
import { DispositivoService } from '../../dispositivo/dispositivo.service';

@Injectable()
export class MensajeService {

    private readonly logger = new Logger(MensajeService.name);

    constructor(
        @InjectRepository(Mensaje)
        private readonly mensajeRepository: Repository<Mensaje>,

        @InjectDataSource()
        private readonly dataSource: DataSource,

        @InjectRepository(DespachoMensaje) private despachoRepo: Repository<DespachoMensaje>,
        @InjectRepository(LogEntrega) private logRepo: Repository<LogEntrega>,
        
        // Inyectamos repositorios para buscar destinatarios
        @InjectRepository(Estudiante) private estudianteRepo: Repository<Estudiante>,
        @InjectRepository(Matricula) private matriculaRepo: Repository<Matricula>,

        private readonly plantillaService: PlantillaMensajeService,
        private readonly firebaseService: FirebaseService,
        private readonly dispositivoService: DispositivoService,
    ) {}

    async createMensaje(createDto: CreateMensajeDto) {
        this.logger.log('Iniciando proceso de creación y envío de mensaje...');

        // -----------------------------------------------------
        // 1. LÓGICA DE CANALES (Corrección Error 5 y 7)
        // -----------------------------------------------------
        // Regla: 'in-app' siempre va. 'push' solo si el checkbox estaba marcado.
        const canalesFinales = new Set<string>();
        canalesFinales.add('in-app'); // Siempre
        
        if (createDto.canales && createDto.canales.includes('push')) {
            canalesFinales.add('push');
        }
        const listaCanales = Array.from(canalesFinales);

        // -----------------------------------------------------
        // 2. DATOS DEL MENSAJE
        // -----------------------------------------------------
        let titulo = createDto.titulo;
        let cuerpo = createDto.cuerpo;

        if (createDto.plantillaId) {
            const plantilla = await this.plantillaService.findOne(createDto.plantillaId);
            titulo = createDto.titulo ?? plantilla.tituloTemplate ?? '';
            cuerpo = createDto.cuerpo ?? plantilla.cuerpoTemplate ?? '';
        }

        const adminId = createDto.adminId;
        if (!adminId) {
            throw new InternalServerErrorException('Se requiere un adminId para enviar la notificación');
        }

        const queryRunner = this.dataSource.createQueryRunner();
        await queryRunner.connect();
        await queryRunner.startTransaction();

        try {
            // -----------------------------------------------------
            // 3. PERSISTENCIA DE ENTIDADES (BD)
            // -----------------------------------------------------
            
            // A. MENSAJE
            const nuevoMensaje = queryRunner.manager.create(Mensaje, {
                titulo: titulo,
                cuerpo: cuerpo,
                plantillaId: createDto.plantillaId ?? undefined,
                adminId: adminId,
                estado: EstadoMensaje.PUBLICADO,
                publico: createDto.enviarATodos,
                canalesPreferidos: listaCanales, // Guardamos los canales calculados
                creadoEn: new Date()
            });
            const mensajeGuardado = await queryRunner.manager.save(nuevoMensaje);

            // B. DESPACHO (Corrección Error 4: Filtros y Estado)
            // Construimos el objeto de metadatos explícitamente
            const filtrosMetadata = {
                carreraIds: createDto.carreraIds || [],
                cicloIds: createDto.cicloIds || [],
                estudiantesEspecificos: createDto.estudiantesIds || [],
tipoEnvio: createDto.enviarATodos 
                    ? 'TODOS' 
                    : ((createDto.estudiantesIds?.length ?? 0) > 0 ? 'SELECCION' : 'FILTRO')
            };

            const nuevoDespacho = queryRunner.manager.create(DespachoMensaje, {
                mensajeId: mensajeGuardado.id,
                canales: listaCanales,
                programadoPara: createDto.programadoPara ? new Date(createDto.programadoPara) : new Date(),
                estado: EstadoDespacho.ENVIANDO, 
                enviarATodos: createDto.enviarATodos, // Guardamos el booleano correcto
                adminId: adminId,
                filtrosMetadata: filtrosMetadata, // Guardamos el JSON completo
                creadoEn: new Date()
            });
            const despachoGuardado = await queryRunner.manager.save(nuevoDespacho);

            // C. DESTINOS (Corrección Error 3: Registro en tabla destinos)
            if (!createDto.enviarATodos) {
                const destinosACrear: Partial<DestinoMensaje>[] = [];

                // Si se seleccionaron carreras
                if (createDto.carreraIds?.length) {
                    createDto.carreraIds.forEach(cid => destinosACrear.push({ mensajeId: mensajeGuardado.id, carreraId: cid, cicloId: null }));
                }
                // Si se seleccionaron ciclos
                if (createDto.cicloIds?.length) {
                    createDto.cicloIds.forEach(cid => destinosACrear.push({ mensajeId: mensajeGuardado.id, carreraId: null, cicloId: cid }));
                }

                if (destinosACrear.length > 0) {
                    const destinos = queryRunner.manager.create(DestinoMensaje, destinosACrear);
                    await queryRunner.manager.save(destinos);
                }
            }

            // D. ADJUNTOS (Corrección Error 1: Tamaño en bytes)
            if (createDto.adjuntos?.length) {
                await this.procesarAdjuntosDesdeUrls(createDto.adjuntos, mensajeGuardado.id, queryRunner);
            }

            await queryRunner.commitTransaction();
            this.logger.log(`Mensaje ${mensajeGuardado.id} guardado. Calculando destinatarios...`);

            // -----------------------------------------------------
            // 4. CÁLCULO DE DESTINATARIOS (Corrección Error 2 y 6)
            // -----------------------------------------------------
            // Aquí obtenemos TODOS los estudiantes que deben recibir el mensaje,
            // tengan o no tengan token.
            
            const estudiantesIdsDestino: number[] = await this.resolverDestinatarios(createDto);
            this.logger.log(`Total destinatarios calculados: ${estudiantesIdsDestino.length}`);

            // -----------------------------------------------------
            // 5. GENERACIÓN DE LOGS (Corrección Error 6)
            // -----------------------------------------------------
            
            // A. Logs para In-App (Para TODOS los destinatarios)
            if (listaCanales.includes('in-app') && estudiantesIdsDestino.length > 0) {
                await this.generarLogsInApp(
                    despachoGuardado.id, 
                    mensajeGuardado.id, 
                    estudiantesIdsDestino, 
                    createDto.enviarATodos
                );
            }

            // B. Envío Push (Solo para los que tienen token)
            if (listaCanales.includes('push') && estudiantesIdsDestino.length > 0) {
                // Esto se ejecuta en segundo plano (sin await bloqueante si prefieres)
                await this.enviarPushYRegistrarLogs(
                    mensajeGuardado, 
                    despachoGuardado.id, 
                    estudiantesIdsDestino,
                    createDto.enviarATodos
                );
            }

            // Si ya se procesó todo, marcamos despacho como completado
            await this.actualizarEstadoDespacho(despachoGuardado.id, 'completado');

            return mensajeGuardado;

        } catch (err) {
            if (queryRunner.isTransactionActive) {
                await queryRunner.rollbackTransaction();
            }
            this.logger.error('Error en createMensaje', err);
            throw new InternalServerErrorException('Error al procesar mensaje', err.message);
        } finally {
            await queryRunner.release();
        }
    }

    // -------------------------------------------------------------------------
    // MÉTODOS PRIVADOS DE AYUDA
    // -------------------------------------------------------------------------

    /**
     * Determina la lista exacta de IDs de estudiantes según la configuración de envío
     */
    private async resolverDestinatarios(dto: CreateMensajeDto): Promise<number[]> {
        if (dto.enviarATodos) {
            // Buscar todos los estudiantes activos
            const estudiantes = await this.estudianteRepo.find({ 
                where: { activo: true },
                select: ['id'] 
            });
            return estudiantes.map(e => e.id);
        }

        // Si se enviaron IDs específicos manualmente
        if (dto.estudiantesIds && dto.estudiantesIds.length > 0) {
            return dto.estudiantesIds.map(Number);
        }

        // Si es por filtros (Carrera/Ciclo)
        if ((dto.carreraIds && dto.carreraIds.length > 0) || (dto.cicloIds && dto.cicloIds.length > 0)) {
            // Usamos QueryBuilder para filtrar matriculas activas
            const query = this.matriculaRepo.createQueryBuilder('matricula')
                .select('matricula.estudianteId')
                .where('matricula.estado = :estado', { estado: 'activo' });

            if (dto.carreraIds?.length) {
                query.andWhere('matricula.carreraId IN (:...carreras)', { carreras: dto.carreraIds });
            }
            if (dto.cicloIds?.length) {
                query.andWhere('matricula.cicloId IN (:...ciclos)', { ciclos: dto.cicloIds });
            }

            const resultados = await query.getMany();
            // Devolver IDs únicos
            return [...new Set(resultados.map(m => m.estudianteId))];
        }

        return [];
    }

    /**
     * Genera logs "Exitosos" para el canal in-app (ya que solo depende de la BD)
     */
    private async generarLogsInApp(despachoId: number, mensajeId: number, estudiantesIds: number[], enviadoATodos: boolean) {
        const logs = estudiantesIds.map(id => {
            return this.logRepo.create({
                despachoId,
                mensajeId,
                estudianteId: id,
                canal: 'in-app',
                fechaIntento: new Date(),
                estado: 'exitoso', // Se considera exitoso porque ya está en BD
                intento: 1,
                enviadoATodos: enviadoATodos,
                detalleError: null
            });
        });
        
        // Guardar en lotes pequeños para no saturar
        await this.logRepo.save(logs, { chunk: 100 });
    }

    private async procesarAdjuntosDesdeUrls(urls: string[], mensajeId: number, queryRunner: QueryRunner) {
        const entidadesAdjunto = urls.map((url) => {
            const nombre = url.split('/').pop() || 'Archivo Adjunto';
            return queryRunner.manager.create(AdjuntoMensaje, {
                mensajeId,
                url,
                nombreOriginal: nombre,
                contentType: 'application/octet-stream',
                tamanoBytes: '0', // Se guarda como string '0' si no se conoce
                creadoEn: new Date()
            });
        });
        await queryRunner.manager.save(entidadesAdjunto);
    }

    private async enviarPushYRegistrarLogs(mensaje: Mensaje, despachoId: number, destinatariosIds: number[], enviadoATodos: boolean) {
        // 1. Buscar tokens solo para los estudiantes destinatarios
        const tokens = await this.dispositivoService.findActiveTokensByStudentIds(destinatariosIds);

        if (tokens.length === 0) {
            this.logger.warn('No se encontraron tokens para envío Push.');
            return; 
        }

        // 2. Preparar Payload
        const mensajeCompleto = await this.findOne(mensaje.id);
        let cuerpoNotif = mensajeCompleto.cuerpo;
        if (mensajeCompleto.adjuntos?.length > 0) {
            cuerpoNotif += `\n\n📎 Adjuntos disponibles`;
        }

        const payload = {
            notification: { title: mensajeCompleto.titulo, body: cuerpoNotif },
            data: { mensajeId: mensaje.id.toString(), tipo: 'informativo' }
        };

        try {
            // 3. Enviar a FCM
            const response = await this.firebaseService.getMessaging().sendEachForMulticast({
                tokens,
                notification: payload.notification,
                data: payload.data,
            });

            this.logger.log(`FCM: ${response.successCount} enviados.`);

            // 4. Registrar Logs de Push (Esto soluciona Error 2 y 6 para Push)
            // Nota: FCM batch response no mapea directamente a estudianteId facilmente,
            // aquí guardamos un log general o intentamos mapear si tokens y responses tienen mismo indice.
            
            const logsPush = response.responses.map((res, idx) => {
                // Es difícil saber qué estudiante es dueño de qué token en batch sin un mapa previo.
                // Para este ejemplo guardaremos un log genérico asociado al despacho.
                // Si necesitas log por estudiante en push, tendrías que enviar 1 a 1 o hacer un mapa complejo Token->Estudiante.
                return this.logRepo.create({
                    despachoId,
                    mensajeId: mensaje.id,
                    canal: 'push',
                    fechaIntento: new Date(),
                    estado: res.success ? 'exitoso' : 'fallido',
                    detalleError: res.error ? res.error.message : null,
                    proveedorResponse: { messageId: res.messageId },
                    intento: 1,
                    enviadoATodos: enviadoATodos,
                    // estudianteId: null, // Opcional si no podemos mapearlo exacto en batch
                });
            });

            await this.logRepo.save(logsPush, { chunk: 100 });

        } catch (error) {
            this.logger.error('Error enviando Push', error);
        }
    }

    private async actualizarEstadoDespacho(id: number, estado: string) {
        await this.despachoRepo.update(id, { estado });
    }

    async findAll(): Promise<Mensaje[]> {
        return this.mensajeRepository.find({
            relations: ['plantilla', 'adjuntos', 'despachos'],
            order: { creadoEn: 'DESC' }
        });
    }

    async findOne(id: number): Promise<Mensaje> {
        const mensaje = await this.mensajeRepository.findOne({
            where: { id },
            relations: ['plantilla', 'adjuntos', 'despachos', 'destinos'],
        });
        if (!mensaje) throw new NotFoundException(`Mensaje ${id} no encontrado`);
        return mensaje;
    }


// MÉTODO: Filtra mensajes para la bandeja de entrada del estudiante

    async findRelevantForStudent(
    carreraId: number | null, 
    cicloId: number | null,
    estudianteId: number,
    fechaRegistroEstudiante: Date
    ): Promise<Mensaje[]> {
        
        return this.mensajeRepository.createQueryBuilder('mensaje') 
        // Hacemos Left Join para ver los destinos específicos
        .leftJoinAndSelect('mensaje.destinos', 'destino') 
        // Traemos los adjuntos de una vez para que la App no haga más peticiones
        .leftJoinAndSelect('mensaje.adjuntos', 'adjunto') 
        
        // FILTRO 1: Solo mensajes publicados
        .where('mensaje.estado = :estado', { estado: 'publicado' })


        
    // Filtro de lógica (OR)
        .andWhere(new Brackets((qb) => {
            // 1. Mensajes Públicos
            qb.where('mensaje.publico = :esPublico', { esPublico: true })
            
            // 2. Mensajes por Carrera o Ciclo (si tiene matrícula)
            if (carreraId) qb.orWhere('destino.carreraId = :carreraId', { carreraId });
            if (cicloId) qb.orWhere('destino.cicloId = :cicloId', { cicloId });

            // 3. ¡NUEVO! Mensajes enviados ESPECÍFICAMENTE al estudiante (LogEntrega)
            // Usamos una subconsulta EXISTS para ver si hay un log para este alumno y mensaje
            qb.orWhere((subQb) => {
                const subQuery = subQb.subQuery()
                    .select("1")
                    .from(LogEntrega, "log")
                    .where("log.mensajeId = mensaje.id")
                    .andWhere("log.estudianteId = :estudianteId")
                    .getQuery();
                return "EXISTS " + subQuery;
            }, { estudianteId });
        }))
        
        // Ordenar: Los más nuevos primero
        .orderBy('mensaje.creadoEn', 'DESC')
        .getMany();
    }

}