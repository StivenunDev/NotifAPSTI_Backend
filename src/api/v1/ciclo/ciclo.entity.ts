import { DestinoMensaje } from 'src/destino_mensaje/entities/destino_mensaje.entity';
import { Matricula } from '../matricula/matricula.entity';
import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';


@Entity('ciclos')
export class Ciclo {
    @PrimaryGeneratedColumn({ name: 'id_ciclos' })
    id: number;

    @Column({ length: 50 })
    nombre: string;

    @Column({ length: 255, nullable: true })
    descripcion: string;

    // --- Relaciones ---

    @OneToMany(() => DestinoMensaje, (destino) => destino.ciclo)
    destinosMensaje: DestinoMensaje[];

    @OneToMany(() => Matricula, (matricula) => matricula.ciclo)
    matriculas: Matricula[];
}