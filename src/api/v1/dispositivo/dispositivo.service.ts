import {
    Injectable,
    NotFoundException,
    InternalServerErrorException,
    Logger,
} from '@nestjs/common';
import { CreateDispositivoDto } from './dtos/create-dispositivo.dto';
import { UpdateDispositivoDto } from './dtos/update-dispositivo.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Dispositivo } from './dispositivo.entity';
import { Repository } from 'typeorm';

@Injectable()
export class DispositivoService {
    private readonly logger = new Logger(DispositivoService.name);

    constructor(
        @InjectRepository(Dispositivo)
        private readonly dispositivoRepository: Repository<Dispositivo>,
    ) {}

    async registerDevice(
        createDto: CreateDispositivoDto,
        estudianteId: number,
    ): Promise<Dispositivo> {
        if (!estudianteId) {
        this.logger.error(
            'Intento de registrar dispositivo sin estudianteId',
            createDto,
        );
        throw new InternalServerErrorException(
            'El estudianteId es requerido para registrar un dispositivo',
        );
        }

        const { token } = createDto;

        let dispositivo = await this.dispositivoRepository.findOneBy({ token });

        if (dispositivo) {
        // 2. Si existe, actualizarlo
        dispositivo.estudianteId = estudianteId;
        dispositivo.activo = true;
        dispositivo.ultimoUso = new Date();
        dispositivo.proveedor = createDto.proveedor;
        dispositivo.tipo = createDto.tipo;

        // Usamos el operador '??' (Nullish Coalescing)
        // Si createDto.metadata es 'undefined' o 'null', asigna 'null'
        dispositivo.metadata = createDto.metadata ?? null;
        // --- FIN DE LA CORRECCIÓN ---

        } else {
        // 3. Si no existe, crear uno nuevo
        dispositivo = this.dispositivoRepository.create({
            token: createDto.token,
            proveedor: createDto.proveedor,
            tipo: createDto.tipo,
            metadata: createDto.metadata ?? null,

            estudianteId: estudianteId,
            activo: true,
            ultimoUso: new Date(),
        });
        }

        return this.dispositivoRepository.save(dispositivo);
    }

    async deregisterDevice(token: string): Promise<{ message: string }> {
        const dispositivo = await this.dispositivoRepository.findOneBy({ token });

        if (dispositivo) {
        dispositivo.activo = false;
        await this.dispositivoRepository.save(dispositivo);
        return { message: 'Dispositivo desactivado' };
        }

        return { message: 'Dispositivo no encontrado o ya desregistrado' };
    }

    // --- Métodos CRUD para Administración ---

    findAll(): Promise<Dispositivo[]> {
        return this.dispositivoRepository.find({ relations: ['estudiante'] });
    }

    async findOne(id: number): Promise<Dispositivo> {
        const dispositivo = await this.dispositivoRepository.findOne({
        where: { id },
        relations: ['estudiante'],
        });
        if (!dispositivo) {
        throw new NotFoundException(`Dispositivo con ID ${id} no encontrado`);
        }
        return dispositivo;
    }

    async update(
        id: number,
        updateDto: UpdateDispositivoDto,
    ): Promise<Dispositivo> {
        const dispositivo = await this.dispositivoRepository.preload({
        id,
        ...updateDto,
        });

        if (!dispositivo) {
        throw new NotFoundException(`Dispositivo con ID ${id} no encontrado`);
        }

        return this.dispositivoRepository.save(dispositivo);
    }

    async remove(id: number) {
        const dispositivo = await this.findOne(id);
        await this.dispositivoRepository.remove(dispositivo);
        return { message: `Dispositivo con ID ${id} eliminado` };
    }


    /**
     * Busca los tokens FCM activos de una lista de estudiantes.
     * Útil para envío masivo de notificaciones.
     */
    async findActiveTokensByStudentIds(estudianteIds: number[]): Promise<string[]> {
        if (!estudianteIds || estudianteIds.length === 0) {
        return [];
        }

        // Usamos createQueryBuilder para ser más eficientes y solo traer el campo 'token'
        const dispositivos = await this.dispositivoRepository
        .createQueryBuilder('d')
        .select('d.token') // Solo nos interesa el token, no el objeto entero
        .where('d.estudianteId IN (:...ids)', { ids: estudianteIds })
        .andWhere('d.activo = :activo', { activo: true })
        .getMany();

        // Mapeamos para devolver un array de strings simple: ['token1', 'token2']
        return dispositivos.map((d) => d.token);
    }
}