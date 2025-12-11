import {
    Injectable,
    NotFoundException,
    ConflictException,
} from '@nestjs/common';
import { CreateEstudianteDto } from '../dtos/create-estudiante.dto';
import { UpdateEstudianteDto } from '../dtos/update-estudiante.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Estudiante } from '../entities/estudiante.entity';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';



// importaciones para metodos orquestados

import { CreateMatriculaDto } from '../../matricula/dtos/create-matricula.dto';
import { CreateDispositivoDto } from '../../dispositivo/dtos/create-dispositivo.dto';
import { MatriculaService } from '../../matricula/matricula.service';
import { CarreraService } from '../../carrera/carrera.service';
import { CicloService } from '../../ciclo/ciclo.service';
import { DispositivoService } from '../../dispositivo/dispositivo.service';

import { MensajeService } from '../../mensajes/services/mensaje.service';



@Injectable()
    export class EstudianteService {
    constructor(
    @InjectRepository(Estudiante)
    private readonly estudianteRepository: Repository<Estudiante>,

    private readonly matriculaBaseService: MatriculaService,
    private readonly carreraBaseService: CarreraService,
    private readonly cicloBaseService: CicloService,
    private readonly dispositivoBaseService: DispositivoService,
    private readonly mensajeService: MensajeService,
    ) {}


    async create(createEstudianteDto: CreateEstudianteDto): Promise<Estudiante> {

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(createEstudianteDto.password, salt);

    const estudiante = this.estudianteRepository.create({
        ...createEstudianteDto,
        password: hashedPassword, // <-- 3. Guardar la contraseña hasheada
    });


    try {
        return await this.estudianteRepository.save(estudiante);
    } catch (error) {
        // Manejar error de llave única (ej: correo duplicado)
        if (error.code === 'ER_DUP_ENTRY') {
        throw new ConflictException('El correo electrónico ya existe');
        }
        throw error;
    }
    }

    findAll(): Promise<Estudiante[]> {
    // Por defecto, no cargamos relaciones pesadas al listar todo
    return this.estudianteRepository.find({
        relations: ['matriculas', 'matriculas.carrera', 'matriculas.ciclo'],
    });
    }

    async findOne(id: number): Promise<Estudiante> {
    const estudiante = await this.estudianteRepository.findOne({
        where: { id },
        // Al buscar uno, sí cargamos sus relaciones
        relations: ['matriculas', 'dispositivos'],
    });

    if (!estudiante) {
        throw new NotFoundException(`Estudiante con ID ${id} no encontrado`);
    }
    return estudiante;
    }

    async update(
    id: number,
    updateEstudianteDto: UpdateEstudianteDto,
    ): Promise<Estudiante> {

    // Hashear la contraseña si se está actualizando
    if (updateEstudianteDto.password) {
        const salt = await bcrypt.genSalt(10);
        updateEstudianteDto.password = await bcrypt.hash(
        updateEstudianteDto.password,
        salt,
        );
    }


    const estudiante = await this.estudianteRepository.preload({
        id,
        ...updateEstudianteDto,
    });

    if (!estudiante) {
        throw new NotFoundException(`Estudiante con ID ${id} no encontrado`);
    }

    try {
        return await this.estudianteRepository.save(estudiante);
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
        throw new ConflictException('El correo electrónico ya existe');
        }
        throw error;
    }
    }

    async remove(id: number) {
    const estudiante = await this.findOne(id);
    await this.estudianteRepository.remove(estudiante);
    return { message: `Estudiante con ID ${id} eliminado` };
    }


    async findOneByEmail(correo: string): Promise<Estudiante | null> {
        return this.estudianteRepository.findOne({ where: { correo } });
    }





    // servicios orquestadoos 

    
    //Inscribe a un estudiante en una carrera y ciclo.
    
    async createMatricula(
        estudianteId: number,
        createMatriculaDto: CreateMatriculaDto,
    ) {
        // 1. Validar que el estudiante existe
        await this.findOne(estudianteId);

        // 2. Validar que la carrera existe
        await this.carreraBaseService.findOne(createMatriculaDto.carreraId);

        // 3. Validar que el ciclo existe
        await this.cicloBaseService.findOne(createMatriculaDto.cicloId);

        // 4. Crear la matrícula
        return this.matriculaBaseService.create({
        ...createMatriculaDto,
        estudianteId: estudianteId,
        });
    }


    //Registra un dispositivo para un estudiante específico.
    
    async registerDevice(
        estudianteId: number, // Este ID vendrá de la Autenticación
        createDispositivoDto: CreateDispositivoDto,
    ) {
        // 1. Validar que el estudiante existe
        await this.findOne(estudianteId);

        // 2. Llamar al servicio base de dispositivos
        return this.dispositivoBaseService.registerDevice(
        createDispositivoDto,
        estudianteId,
        );
    }



    //Desregistra un dispositivo usando su token.

    async deregisterDevice(token: string) {
        // Simplemente pasa la llamada al servicio base (Capa 1)
        return this.dispositivoBaseService.deregisterDevice(token);
    }



    // MÉTODO: Obtiene la bandeja de entrada personalizada

    async getInbox(estudianteId: number) {
        // 1. Obtener info del estudiante (necesitamos su fecha de creación)
        const estudiante = await this.findOne(estudianteId);
        if (!estudiante) throw new NotFoundException('Estudiante no encontrado');

        // 2. Buscar su matrícula ACTIVA para saber carrera y ciclo
        // Nota: Idealmente crear un método findActiveByStudent en MatriculaService para optimizar
        const todasLasMatriculas = await this.matriculaBaseService.findAll(); 
        const matriculaActiva = todasLasMatriculas.find(
            m => m.estudianteId === estudianteId && m.estado === 'activo'
        );

        // Si no tiene matrícula activa, asumimos null (solo verá mensajes públicos)
        const carreraId = matriculaActiva ? matriculaActiva.carreraId : null;
        const cicloId = matriculaActiva ? matriculaActiva.cicloId : null;

        // 3. Llamar al filtro avanzado del MensajeService
        return this.mensajeService.findRelevantForStudent(
            carreraId,
            cicloId,
            estudianteId,
            estudiante.creadoEn || new Date(0) // Fallback por si es null
        );
    }

}