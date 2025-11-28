import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateCicloDto } from './dtos/create-ciclo.dto';
import { UpdateCicloDto } from './dtos/update-ciclo.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Ciclo } from './ciclo.entity';
import { Repository } from 'typeorm';

@Injectable()
export class CicloService {
    constructor(
        @InjectRepository(Ciclo)
        private readonly cicloRepository: Repository<Ciclo>,
    ) {}

    async create(createCicloDto: CreateCicloDto): Promise<Ciclo> {
        const ciclo = this.cicloRepository.create(createCicloDto);
        return this.cicloRepository.save(ciclo);
    }

    findAll(): Promise<Ciclo[]> {
        return this.cicloRepository.find();
    }

    async findOne(id: number): Promise<Ciclo> {
        const ciclo = await this.cicloRepository.findOneBy({ id });
        if (!ciclo) {
        throw new NotFoundException(`Ciclo con ID ${id} no encontrado`);
        }
        return ciclo;
    }

    async update(
        id: number,
        updateCicloDto: UpdateCicloDto,
    ): Promise<Ciclo> {
        const ciclo = await this.cicloRepository.preload({
        id,
        ...updateCicloDto,
        });

        if (!ciclo) {
        throw new NotFoundException(`Ciclo con ID ${id} no encontrado`);
        }

        return this.cicloRepository.save(ciclo);
    }

    async remove(id: number) {
        const ciclo = await this.findOne(id);
        await this.cicloRepository.remove(ciclo);
        return { message: `Ciclo con ID ${id} eliminado` };
    }
}