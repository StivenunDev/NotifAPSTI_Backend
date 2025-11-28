import { DestinoMensaje } from 'src/destino_mensaje/entities/destino_mensaje.entity';
import { Matricula } from '../matricula/matricula.entity';
import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';

@Entity('carreras')
export class Carrera {
    @PrimaryGeneratedColumn({ name: 'id_carreras' })
    id: number;

    @Column({ length: 100 })
    nombre: string;

    @Column({ length: 20, nullable: true })
    abreviatura: string;

    @Column({
        type: 'enum',
        enum: ['activo', 'inactivo'],
        default: 'activo',
    })
    estado: string;

    // --- Relaciones ---

    @OneToMany(() => DestinoMensaje, (destino) => destino.carrera)
    destinosMensaje: DestinoMensaje[];

    @OneToMany(() => Matricula, (matricula) => matricula.carrera)
    matriculas: Matricula[];
}