import { Mensaje } from "./mensaje.entity";
import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    OneToMany,
} from 'typeorm';


@Entity('plantillas_mensaje')
export class PlantillaMensaje {
    @PrimaryGeneratedColumn({ name: 'id_plantillas_mensaje' })
    id: number;

    @Column({ length: 150 })
    nombre: string;

    @Column({ name: 'titulo_template', length: 255, nullable: true })
    tituloTemplate: string;

    @Column({ name: 'cuerpo_template', type: 'text', nullable: true })
    cuerpoTemplate: string;

    @Column({ type: 'json', nullable: true })
    data: object;

    @CreateDateColumn({ name: 'creado_en', type: 'datetime' })
    creadoEn: Date;

    // --- Relaciones ---

    @OneToMany(() => Mensaje, (mensaje) => mensaje.plantilla)
    mensajes: Mensaje[];
}