import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateDestinoMensajeDto } from '../dtos/destino_mensaje_dto/create-destino_mensaje.dto';
import { UpdateDestinoMensajeDto } from '../dtos/destino_mensaje_dto/update-destino_mensaje.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { DestinoMensaje } from '../entities/destino_mensaje.entity';
import { Repository } from 'typeorm';

@Injectable()
export class DestinoMensajeService {
    constructor(
        @InjectRepository(DestinoMensaje)
        private readonly destinoRepository: Repository<DestinoMensaje>,
    ) {}

    /**
     * Método para uso INTERNO (ej: por NotificacionesService).
     * Crea un registro de destino.
     */
    async create(
        createDto: CreateDestinoMensajeDto,
    ): Promise<DestinoMensaje> {
        const destino = this.destinoRepository.create({
        ...createDto,
        carreraId: createDto.carreraId ?? null,
        cicloId: createDto.cicloId ?? null,
        });
        return this.destinoRepository.save(destino);
    }

    /**
     * Método para uso INTERNO (ej: por NotificacionesService).
     * Crea múltiples registros de destino en un solo 'batch'.
     */
    async createMany(
        destinosDto: CreateDestinoMensajeDto[],
    ): Promise<DestinoMensaje[]> {
        const destinos = destinosDto.map((createDto) =>
        this.destinoRepository.create({
            ...createDto,
            carreraId: createDto.carreraId ?? null,
            cicloId: createDto.cicloId ?? null,
        }),
        );
        return this.destinoRepository.save(destinos);
    }

    // Métodos de 'solo lectura' para administración/debugging
    findAll(): Promise<DestinoMensaje[]> {
        return this.destinoRepository.find({ relations: ['mensaje', 'carrera', 'ciclo'] });
    }

    async findOne(id: number): Promise<DestinoMensaje> {
        const destino = await this.destinoRepository.findOne({
        where: { id },
        relations: ['mensaje', 'carrera', 'ciclo'],
        });

        if (!destino) {
        throw new NotFoundException(`Destino con ID ${id} no encontrado`);
        }
        return destino;
    }

    // --- ¡ADVERTENCIA! ---
    // Estos métodos no deberían ser expuestos en un controlador público,
    // ya que la lógica de negocio depende de la cascada de la BD.

    async update(
        id: number,
        updateDto: UpdateDestinoMensajeDto,
    ): Promise<DestinoMensaje> {
        const destino = await this.destinoRepository.preload({
        id,
        ...updateDto,
        });

        if (!destino) {
        throw new NotFoundException(`Destino con ID ${id} no encontrado`);
        }
        return this.destinoRepository.save(destino);
    }

    async remove(id: number) {
        const destino = await this.findOne(id);
        await this.destinoRepository.remove(destino);
        return { message: `Destino con ID ${id} eliminado` };
    }
}