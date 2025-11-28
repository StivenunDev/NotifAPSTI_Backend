import { AdjuntoMensaje } from './adjunto_mensaje.entity';
import { Admin } from '../../usuarios/entities/admin.entity';
import { DespachoMensaje } from './despacho_mensaje.entity';
import { DestinoMensaje } from './destino_mensaje.entity';
import { LogEntrega } from './log_entrega.entity';
import { PlantillaMensaje } from './plantilla_mensaje';
import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    ManyToOne,
    JoinColumn,
    OneToMany,
    Index,
} from 'typeorm';


@Entity('mensajes')
export class Mensaje {
    @PrimaryGeneratedColumn({ name: 'id_mensajes' })
    id: number;

    @Column({ name: 'plantilla_id', nullable: true })
    plantillaId: number;

    @Column({ length: 255 })
    titulo: string;

    @Column({ type: 'text' })
    cuerpo: string;

    @Column({ name: 'canales_preferidos', type: 'json', nullable: true })
    canalesPreferidos: object;

    @Column({ type: 'boolean', default: false })
    publico: boolean;

    @Column({ name: 'admin_id', nullable: true })
    adminId: number | null;



    @CreateDateColumn({ name: 'creado_en', type: 'datetime' })
    creadoEn: Date;

    @Index() // Indexar el estado es bueno para buscar mensajes "publicados"
    @Column({
        type: 'enum',
        enum: ['borrador', 'publicado', 'archivado'],
        default: 'borrador',
    })
    estado: string;

    // --- Relaciones ---

    @ManyToOne(() => PlantillaMensaje, (plantilla) => plantilla.mensajes, {
        nullable: true,
    })
    @JoinColumn({ name: 'plantilla_id' })
    plantilla: PlantillaMensaje;

    @OneToMany(() => AdjuntoMensaje, (adjunto) => adjunto.mensaje)
    adjuntos: AdjuntoMensaje[];

    @OneToMany(() => DespachoMensaje, (despacho) => despacho.mensaje)
    despachos: DespachoMensaje[];

    @OneToMany(() => DestinoMensaje, (destino) => destino.mensaje)
    destinos: DestinoMensaje[];

    @OneToMany(() => LogEntrega, (log) => log.mensaje)
    logsEntrega: LogEntrega[];

    @ManyToOne(() => Admin, (admin) => admin.mensajes, {
    nullable: true,
    onDelete: 'SET NULL',
    })
    @JoinColumn({ name: 'admin_id' })
    admin: Admin;
}