import { Injectable, NotFoundException } from '@nestjs/common';
import { CreatePlantillaMensajeDto } from '../dtos/plantilla_mensaje_dto/create-plantilla_mensaje.dto';
import { UpdatePlantillaMensajeDto } from '../dtos/plantilla_mensaje_dto/update-plantilla_mensaje.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { PlantillaMensaje } from '../entities/plantilla_mensaje';
import { Repository } from 'typeorm';

@Injectable()
export class PlantillaMensajeService {
    constructor(
        @InjectRepository(PlantillaMensaje)
        private readonly plantillaRepository: Repository<PlantillaMensaje>,
    ) {}

    async create(
        createDto: CreatePlantillaMensajeDto,
    ): Promise<PlantillaMensaje> {
        const plantilla = this.plantillaRepository.create(createDto);
        return this.plantillaRepository.save(plantilla);
    }

    findAll(): Promise<PlantillaMensaje[]> {
        return this.plantillaRepository.find();
    }

    async findOne(id: number): Promise<PlantillaMensaje> {
        const plantilla = await this.plantillaRepository.findOneBy({ id });
        if (!plantilla) {
        throw new NotFoundException(`Plantilla con ID ${id} no encontrada`);
        }
        return plantilla;
    }

    async update(
        id: number,
        updateDto: UpdatePlantillaMensajeDto,
    ): Promise<PlantillaMensaje> {
        const plantilla = await this.plantillaRepository.preload({
        id,
        ...updateDto,
        });

        if (!plantilla) {
        throw new NotFoundException(`Plantilla con ID ${id} no encontrada`);
        }

        return this.plantillaRepository.save(plantilla);
    }

    async remove(id: number) {
        const plantilla = await this.findOne(id);
        await this.plantillaRepository.remove(plantilla);
        return { message: `Plantilla con ID ${id} eliminada` };
    }
}