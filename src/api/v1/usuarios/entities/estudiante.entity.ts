import { Dispositivo } from '../../dispositivo/dispositivo.entity';
import { LogEntrega } from '../../mensajes/entities/log_entrega.entity';
import { Matricula } from '../../matricula/matricula.entity';






import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    OneToMany,
    Index,
} from 'typeorm';
import { Exclude } from 'class-transformer';

@Entity('estudiantes')
export class Estudiante {
    @PrimaryGeneratedColumn({ name: 'id_estudiantes' })
    id: number;

    @Column({ length: 100 })
    nombres: string;

    @Column({ length: 100 })
    apellidos: string;

    @Index({ unique: true })
    @Column({ length: 150, unique: true, nullable: true })
    correo: string;

    @Column({
    type: 'varchar',
    length: 255,
    nullable: true, // Lo ponemos nullable para que coincida con tu SQL
    comment: 'Contraseña hasheada (bcrypt)',})
    @Exclude() // <-- 2. ¡MUY IMPORTANTE!
    password: string | null;

    @Column({ name: 'foto_url', type: 'text', nullable: true })
    fotoUrl: string | null;

    @Column({ type: 'boolean', default: true })
    activo: boolean;

    @Column({ name: 'push_consent', type: 'boolean', default: true })
    pushConsent: boolean;

    @CreateDateColumn({ name: 'creado_en', type: 'datetime' })
    creadoEn: Date;

    // --- Relaciones ---

    @OneToMany(() => Dispositivo, (dispositivo) => dispositivo.estudiante)
    dispositivos: Dispositivo[];

    @OneToMany(() => Matricula, (matricula) => matricula.estudiante)
    matriculas: Matricula[];

    @OneToMany(() => LogEntrega, (log) => log.estudiante)
    logsEntrega: LogEntrega[];
}