import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateLogEntregaDto } from '../dtos/log_entrega_dto/create-log_entrega.dto';
import { UpdateLogEntregaDto } from '../dtos/log_entrega_dto/update-log_entrega.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { LogEntrega } from '../entities/log_entrega.entity';
import { Repository } from 'typeorm';

@Injectable()
export class LogEntregaService {
    constructor(
        @InjectRepository(LogEntrega)
        private readonly logRepository: Repository<LogEntrega>,
    ) {}

    /**
     * Método para uso INTERNO (ej: por el Worker de envío).
     * Crea un nuevo registro de log, usualmente como 'pendiente'.
     */
    async create(createDto: CreateLogEntregaDto): Promise<LogEntrega> {
        const log = this.logRepository.create({
        ...createDto,
        estudianteId: createDto.estudianteId ?? null,
        dispositivoId: createDto.dispositivoId ?? null,
        fechaIntento: createDto.fechaIntento ?? new Date(),
        detalleError: createDto.detalleError ?? null,
        proveedorResponse: createDto.proveedorResponse ?? null,
        });
        return this.logRepository.save(log);
    }

    /**
     * Método para uso INTERNO (ej: por el Worker de envío).
     * Actualiza un log después de un intento de envío.
     */
    async update(
        id: string, // El ID es bigint (string)
        updateDto: UpdateLogEntregaDto,
    ): Promise<LogEntrega> {
        const log = await this.logRepository.preload({
        id,
        ...updateDto,
        });

        if (!log) {
        throw new NotFoundException(`Log con ID ${id} no encontrado`);
        }
        return this.logRepository.save(log);
    }

    // --- Métodos de 'solo lectura' para Administración ---

    findAll(): Promise<LogEntrega[]> {
        return this.logRepository.find({
        relations: ['estudiante', 'dispositivo', 'mensaje'],
        });
    }

    async findOne(id: string): Promise<LogEntrega> { // ID es bigint (string)
        const log = await this.logRepository.findOne({
        where: { id },
        relations: ['estudiante', 'dispositivo', 'mensaje'],
        });

        if (!log) {
        throw new NotFoundException(`Log con ID ${id} no encontrado`);
        }
        return log;
    }
}