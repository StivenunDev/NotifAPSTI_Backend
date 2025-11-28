import { Carrera } from '../../carrera/carrera.entity';
import { Ciclo } from '../../ciclo/ciclo.entity';
import { Mensaje } from './mensaje.entity';
import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    ManyToOne,
    JoinColumn,
    Index,
} from 'typeorm';


@Entity('destinos_mensaje')
export class DestinoMensaje {
    @PrimaryGeneratedColumn({ name: 'id_destinos_mensaje' })
    id: number;

    @Index() // Indexado para buscar rápido todos los destinos de un mensaje
    @Column({ name: 'mensaje_id' })
    mensajeId: number;

    @Column({ name: 'carrera_id', nullable: true })
    carreraId: number|null;

    @Column({ name: 'ciclo_id', nullable: true })
    cicloId: number|null;

    // --- Relaciones ---

    @ManyToOne(() => Mensaje, (mensaje) => mensaje.destinos, {
        onDelete: 'CASCADE', // Si se borra el Mensaje, se borran sus destinos.
    })
    @JoinColumn({ name: 'mensaje_id' })
    mensaje: Mensaje;

    @ManyToOne(() => Carrera, (carrera) => carrera.destinosMensaje, {
        nullable: true,
        onDelete: 'SET NULL', // Si se borra la Carrera, este campo se vuelve NULL.
    })
    @JoinColumn({ name: 'carrera_id' })
    carrera: Carrera;

    @ManyToOne(() => Ciclo, (ciclo) => ciclo.destinosMensaje, {
        nullable: true,
        onDelete: 'SET NULL', // Si se borra el Ciclo, este campo se vuelve NULL.
    })
    @JoinColumn({ name: 'ciclo_id' })
    ciclo: Ciclo;
}