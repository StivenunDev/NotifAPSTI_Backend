import { DespachoMensaje } from './despacho_mensaje.entity';
import { Dispositivo } from '../../dispositivo/dispositivo.entity';
import { Estudiante } from '../../usuarios/entities/estudiante.entity';
import { Mensaje } from './mensaje.entity';
import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    ManyToOne,
    JoinColumn,
    Index,
} from 'typeorm';

@Entity('log_entregas')
export class LogEntrega {
    @PrimaryGeneratedColumn({ name: 'id_log_entregas', type: 'bigint' })
    id: string; // Se usa string para bigint

    @Index()
    @Column({ name: 'despacho_id' })
    despachoId: number;

    @Index()
    @Column({ name: 'mensaje_id' })
    mensajeId: number;

    @Index()
    @Column({ name: 'estudiante_id', nullable: true })
    estudianteId: number | null; // <--- CORRECCIÓN 1

    @Index()
    @Column({ name: 'dispositivo_id', nullable: true })
    dispositivoId: number | null; // <--- CORRECCIÓN 2

    @Column({ length: 50 })
    canal: string;

    @Column({ name: 'fecha_intento', type: 'datetime', nullable: true })
    fechaIntento: Date | null; // <--- CORRECCIÓN 3

    @Index()
    @Column({
        type: 'enum',
        enum: ['pendiente', 'exitoso', 'fallido'],
        default: 'pendiente',
    })
    estado: string;

    @Column({ name: 'detalle_error', type: 'text', nullable: true })
    detalleError: string | null; // <--- CORRECCIÓN 4

    @Column({ name: 'proveedor_response', type: 'json', nullable: true })
    proveedorResponse: object | null; // <--- CORRECCIÓN 5

    @Column({ type: 'int', default: 1 })
    intento: number;

    @Column({ name: 'enviado_a_todos', type: 'boolean', default: false })
    enviadoATodos: boolean;

    // --- Relaciones ---

    @ManyToOne(() => DespachoMensaje, (despacho) => despacho.logsEntrega, {
        onDelete: 'CASCADE',
    })
    @JoinColumn({ name: 'despacho_id' })
    despacho: DespachoMensaje;

    @ManyToOne(() => Mensaje, (mensaje) => mensaje.logsEntrega, {
        onDelete: 'CASCADE',
    })
    @JoinColumn({ name: 'mensaje_id' })
    mensaje: Mensaje;

    @ManyToOne(() => Estudiante, (estudiante) => estudiante.logsEntrega, {
        nullable: true,
        onDelete: 'SET NULL',
    })
    @JoinColumn({ name: 'estudiante_id' })
    estudiante: Estudiante;

    @ManyToOne(() => Dispositivo, (dispositivo) => dispositivo.logsEntrega, {
        nullable: true,
        onDelete: 'SET NULL',
    })
    @JoinColumn({ name: 'dispositivo_id' })
    dispositivo: Dispositivo;
}