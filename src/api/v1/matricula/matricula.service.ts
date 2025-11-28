import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateMatriculaDto } from './dtos/create-matricula.dto';
import { UpdateMatriculaDto } from './dtos/update-matricula.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Matricula } from './matricula.entity';
import { Repository } from 'typeorm';

@Injectable()
export class MatriculaService {
    constructor(
        @InjectRepository(Matricula)
        private readonly matriculaRepository: Repository<Matricula>,
    ) {}

    async create(createMatriculaDto: CreateMatriculaDto): Promise<Matricula> {
        // NOTA: Un servicio orquestador (Capa 2) debería verificar
        // que estudianteId, carreraId y cicloId existen antes de llamar a este método.
        // Este servicio base confía en que los IDs son correctos.
        const matricula = this.matriculaRepository.create(createMatriculaDto);
        return this.matriculaRepository.save(matricula);
    }

    findAll(): Promise<Matricula[]> {
        // Al listar, es crucial cargar las relaciones para ver la info completa
        return this.matriculaRepository.find({
        relations: ['estudiante', 'carrera', 'ciclo'],
        });
    }

    async findOne(id: number): Promise<Matricula> {
        const matricula = await this.matriculaRepository.findOne({
        where: { id },
        relations: ['estudiante', 'carrera', 'ciclo'],
        });

        if (!matricula) {
        throw new NotFoundException(`Matrícula con ID ${id} no encontrada`);
        }
        return matricula;
    }

    async update(
        id: number,
        updateMatriculaDto: UpdateMatriculaDto,
    ): Promise<Matricula> {
        const matricula = await this.matriculaRepository.preload({
        id,
        ...updateMatriculaDto,
        });

        if (!matricula) {
        throw new NotFoundException(`Matrícula con ID ${id} no encontrada`);
        }

        return this.matriculaRepository.save(matricula);
    }

    async remove(id: number) {
        const matricula = await this.findOne(id);
        await this.matriculaRepository.remove(matricula);
        return { message: `Matrícula con ID ${id} eliminada` };
    }
}