import { Admin } from '../../usuarios/entities/admin.entity';
import { LogEntrega } from './log_entrega.entity';
import { Mensaje } from './mensaje.entity';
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


@Entity('despachos_mensaje')
export class DespachoMensaje {
    @PrimaryGeneratedColumn({ name: 'id_despachos_mensaje' })
    id: number;

    @Index() // Para buscar rápido todos los despachos de un mensaje
    @Column({ name: 'mensaje_id' })
    mensajeId: number;

    @Column({ type: 'json' })
    canales: string[]; // Ej: ["push", "email"]

    @Column({ name: 'programado_para', type: 'datetime', nullable: true })
    programadoPara: Date;


    @Column({ name: 'admin_id', nullable: true })
    adminId: number | null;



    @CreateDateColumn({ name: 'creado_en', type: 'datetime' })
    creadoEn: Date;

    @Index() // Muy importante para los workers/cronjobs
    @Column({
        type: 'enum',
        enum: ['programado', 'enviando', 'completado', 'cancelado'],
        default: 'programado',
    })
    estado: string;

    @Column({ name: 'enviar_a_todos', type: 'boolean', default: false })
    enviarATodos: boolean;

    @Column({ name: 'filtros_metadata', type: 'json', nullable: true })
    filtrosMetadata: object |null;

    // --- Relaciones ---

    @ManyToOne(() => Mensaje, (mensaje) => mensaje.despachos, {
        onDelete: 'CASCADE', // Si se borra el Mensaje, se borran sus despachos.
    })
    @JoinColumn({ name: 'mensaje_id' })
    mensaje: Mensaje;

    @OneToMany(() => LogEntrega, (log) => log.despacho)
    logsEntrega: LogEntrega[];

    @ManyToOne(() => Admin, (admin) => admin.despachos, {
    nullable: true,
    onDelete: 'SET NULL',
    })
    @JoinColumn({ name: 'admin_id' })
    admin: Admin;

}