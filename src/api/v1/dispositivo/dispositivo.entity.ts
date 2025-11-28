import { Estudiante } from '../usuarios/entities/estudiante.entity';
import { LogEntrega } from 'src/log_entrega/entities/log_entrega.entity';
import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    ManyToOne,
    JoinColumn,
    Index,
    OneToMany,
} from 'typeorm';

@Entity('dispositivos')
export class Dispositivo {
    @PrimaryGeneratedColumn({ name: 'id_dispositivos' })
    id: number;

    @Index()
    @Column({ name: 'estudiante_id' })
    estudianteId: number;

    @Index()
    @Column({ type: 'text' })
    token: string;

    @Column({
        type: 'enum',
        enum: ['FCM', 'APNS', 'WebPush'],
        default: 'FCM',
    })
    proveedor: string;

    @Column({
        type: 'enum',
        enum: ['android', 'ios', 'web'],
        default: 'android',
    })
    tipo: string;

    @Column({ type: 'boolean', default: true })
    activo: boolean;

    @Column({ type: 'date', nullable: true, name: 'ultimo_uso' })
    ultimoUso: Date;

    @Column({ type: 'json', nullable: true })
    metadata: object | null;

    // --- Relaciones ---

    @ManyToOne(() => Estudiante, (estudiante) => estudiante.dispositivos)
    @JoinColumn({ name: 'estudiante_id' })
    estudiante: Estudiante;

    @OneToMany(() => LogEntrega, (log) => log.dispositivo)
    logsEntrega: LogEntrega[];
}