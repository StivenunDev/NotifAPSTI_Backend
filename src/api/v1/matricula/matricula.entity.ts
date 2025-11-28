import { Carrera } from 'src/carrera/entities/carrera.entity';
import { Ciclo } from 'src/ciclo/entities/ciclo.entity';
import { Estudiante } from 'src/estudiante/entities/estudiante.entity';
import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    ManyToOne,
    JoinColumn,
} from 'typeorm';


@Entity('matriculas')
export class Matricula {
    @PrimaryGeneratedColumn({ name: 'id_matriculas' })
    id: number;

    @Column({ name: 'estudiante_id' })
    estudianteId: number;

    @Column({ name: 'carrera_id' })
    carreraId: number;

    @Column({ name: 'ciclo_id' })
    cicloId: number;

    @Column({ type: 'date', nullable: true, name: 'fecha_matricula' })
    fechaMatricula: Date;

    @Column({
        type: 'enum',
        enum: ['activo', 'inactivo'],
        default: 'activo',
    })
    estado: string;

    // --- Relaciones ---

    @ManyToOne(() => Estudiante, (estudiante) => estudiante.matriculas)
    @JoinColumn({ name: 'estudiante_id' })
    estudiante: Estudiante;

    @ManyToOne(() => Carrera, (carrera) => carrera.matriculas)
    @JoinColumn({ name: 'carrera_id' })
    carrera: Carrera;

    @ManyToOne(() => Ciclo, (ciclo) => ciclo.matriculas)
    @JoinColumn({ name: 'ciclo_id' })
    ciclo: Ciclo;
}