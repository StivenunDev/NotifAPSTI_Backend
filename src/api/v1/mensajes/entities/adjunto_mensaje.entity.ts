import { Mensaje } from "./mensaje.entity";
import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    ManyToOne,
    JoinColumn,
    Index,
} from 'typeorm';


@Entity('adjuntos_mensaje')
export class AdjuntoMensaje {
    @PrimaryGeneratedColumn({ name: 'id_adjuntos_mensaje' })
    id: number;

    @Index()
    @Column({ name: 'mensaje_id', nullable: true })
    mensajeId: number;

    @Column({ name: 'nombre_original', length: 255 })
    nombreOriginal: string;

    @Column({ type: 'text' })
    url: string;

    @Column({ name: 'content_type', length: 100, nullable: true })
    contentType: string;

    
    @Column({ name: 'tamano_bytes', type: 'bigint', nullable: true })
    tamanoBytes: string; // Se usa 'string' para big_int por seguridad

    @Column({ type: 'json', nullable: true })
    metadata: object|null;

    @CreateDateColumn({ name: 'creado_en', type: 'datetime' })
    creadoEn: Date;

    // --- Relaciones ---

    @ManyToOne(() => Mensaje, (mensaje) => mensaje.adjuntos, {
        onDelete: 'CASCADE',
    })
    @JoinColumn({ name: 'mensaje_id' })
    mensaje: Mensaje;
}