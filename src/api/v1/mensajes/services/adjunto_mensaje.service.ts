import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { CreateAdjuntoMensajeDto } from '../dtos/adjunto_mensaje_dto/create-adjunto_mensaje.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { AdjuntoMensaje } from '../entities/adjunto_mensaje.entity';
import { Repository, In } from 'typeorm';

@Injectable()
export class AdjuntoMensajeService {
    private readonly logger = new Logger(AdjuntoMensajeService.name);

    constructor(
        @InjectRepository(AdjuntoMensaje)
        private readonly adjuntoRepository: Repository<AdjuntoMensaje>,
    ) {}

    /**
     * ¡IMPORTANTE! Este método NO debería ser llamado por un controlador
     * que acepte JSON. Debería ser llamado internamente por un
     * 'FileUploadService' después de que un archivo se sube a S3/GCS.
     */
    async create(
        createDto: CreateAdjuntoMensajeDto,
    ): Promise<AdjuntoMensaje> {
        
        // Creamos el objeto 'adjunto' manualmente para asegurar
        // que los tipos coincidan perfectamente.
        const adjunto = this.adjuntoRepository.create({
        mensajeId: createDto.mensajeId ?? undefined, // Asignar si existe
        nombreOriginal: createDto.nombreOriginal,
        url: createDto.url,
        contentType: createDto.contentType,
        // La entidad espera un string para bigint
        tamanoBytes: String(createDto.tamanoBytes ?? 0), 
        metadata: createDto.metadata ?? null, // Asignamos 'null' si es 'undefined'
        });


        // 'adjunto' es ahora un objeto 'AdjuntoMensaje', por lo que '.save()'
        // devolverá 'Promise<AdjuntoMensaje>' y el Error 2 desaparece.
        return this.adjuntoRepository.save(adjunto);
    }

    findAll(): Promise<AdjuntoMensaje[]> {
        return this.adjuntoRepository.find();
    }

    async findOne(id: number): Promise<AdjuntoMensaje> {
        const adjunto = await this.adjuntoRepository.findOneBy({ id });
        if (!adjunto) {
        throw new NotFoundException(`Adjunto con ID ${id} no encontrado`);
        }
        return adjunto;
    }

    /**
     * Método útil para que el 'NotificacionesService' (Capa 2)
     * asigne un mensaje a uno o más adjuntos que ya fueron subidos.
     */
    async assignMensajeToAdjuntos(
        mensajeId: number,
        adjuntoIds: number[],
    ): Promise<void> {
        if (!adjuntoIds || adjuntoIds.length === 0) {
        return;
        }

        await this.adjuntoRepository.update(
        { id: In(adjuntoIds) },
        { mensajeId: mensajeId },
        );
    }

    async remove(id: number) {
        const adjunto = await this.findOne(id);

        // TODO: Implementar lógica para borrar el archivo
        // del bucket de S3/GCS usando la 'adjunto.url'
        this.logger.log(`Borrando archivo de storage: ${adjunto.url}`);

        await this.adjuntoRepository.remove(adjunto);
        return { message: `Adjunto con ID ${id} eliminado` };
    }
}