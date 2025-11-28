import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateCarreraDto } from './dtos/create-carrera.dto';
import { UpdateCarreraDto } from './dtos/update-carrera.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Carrera } from './carrera.entity';
import { Repository } from 'typeorm';

@Injectable()
export class CarreraService {
    constructor(
        @InjectRepository(Carrera)
        private readonly carreraRepository: Repository<Carrera>,
    ) {}

    async create(createCarreraDto: CreateCarreraDto): Promise<Carrera> {
        const carrera = this.carreraRepository.create(createCarreraDto);
        return this.carreraRepository.save(carrera);
    }

    findAll(): Promise<Carrera[]> {
        return this.carreraRepository.find();
    }

    async findOne(id: number): Promise<Carrera> {
        const carrera = await this.carreraRepository.findOneBy({ id });
        if (!carrera) {
        throw new NotFoundException(`Carrera con ID ${id} no encontrada`);
        }
        return carrera;
    }

    async update(
        id: number,
        updateCarreraDto: UpdateCarreraDto,
    ): Promise<Carrera> {
        const carrera = await this.carreraRepository.preload({
        id,
        ...updateCarreraDto,
        });

        if (!carrera) {
        throw new NotFoundException(`Carrera con ID ${id} no encontrada`);
        }

        return this.carreraRepository.save(carrera);
    }

    async remove(id: number) {
        const carrera = await this.findOne(id);
        await this.carreraRepository.remove(carrera);
        return { message: `Carrera con ID ${id} eliminada` };
    }
}