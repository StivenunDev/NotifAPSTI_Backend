import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateDespachoMensajeDto } from '../dtos/despacho_mensaje_dto/create-despacho_mensaje.dto';
import { UpdateDespachoMensajeDto } from '../dtos/despacho_mensaje_dto/update-despacho_mensaje.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { DespachoMensaje } from '../entities/despacho_mensaje.entity';
import { Repository } from 'typeorm';

@Injectable()
export class DespachoMensajeService {
    constructor(
        @InjectRepository(DespachoMensaje)
        private readonly despachoRepository: Repository<DespachoMensaje>,
    ) {}

    /**
     * Método para uso INTERNO (ej: por NotificacionesService).
     */
    async create(
        createDto: CreateDespachoMensajeDto,
    ): Promise<DespachoMensaje> {
        
        const despacho = this.despachoRepository.create({
        ...createDto,
        filtrosMetadata: createDto.filtrosMetadata ?? null,
        });

        return this.despachoRepository.save(despacho);
    }

    findAll(): Promise<DespachoMensaje[]> {
        return this.despachoRepository.find({ relations: ['mensaje'] });
    }

    async findOne(id: number): Promise<DespachoMensaje> {
        const despacho = await this.despachoRepository.findOne({
        where: { id },
        relations: ['mensaje', 'logsEntrega'],
        });

        if (!despacho) {
        throw new NotFoundException(`Despacho con ID ${id} no encontrado`);
        }
        return despacho;
    }

    /**
     * Actualiza un despacho.
     */
    async update(
        id: number,
        updateDto: UpdateDespachoMensajeDto,
    ): Promise<DespachoMensaje> {
        
        const updateData: Partial<DespachoMensaje> = {
        ...updateDto,
        filtrosMetadata: updateDto.filtrosMetadata ?? null,
        };

        const despacho = await this.despachoRepository.preload({
        id,
        ...updateData,
        });

        if (!despacho) {
        throw new NotFoundException(`Despacho con ID ${id} no encontrado`);
        }

        return this.despachoRepository.save(despacho);
    }

    async remove(id: number) {
        const despacho = await this.findOne(id);
        await this.despachoRepository.remove(despacho);
        return { message: `Despacho con ID ${id} eliminado` };
    }
}