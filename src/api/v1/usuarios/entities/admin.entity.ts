import { Column, Entity, PrimaryGeneratedColumn, CreateDateColumn, OneToMany } from 'typeorm';
import { Exclude } from 'class-transformer';
import { Mensaje } from '../../mensajes/entities/mensaje.entity';
import { DespachoMensaje } from '../../mensajes/entities/despacho_mensaje.entity';

export enum AdminRol {
    ADMIN = 'admin',
    OPERARIO = 'operario',
}

@Entity('administradores')
export class Admin {
    @PrimaryGeneratedColumn({ name: 'id_admin' })
    id: number;

    @Column({ length: 100 })
    nombres: string;

    @Column({ length: 100 })
    apellidos: string;

    @Column({ length: 150, unique: true })
    correo: string;

    @Column({ length: 255, comment: 'Contraseña hasheada (bcrypt)' })
    @Exclude() // Ocultar contraseña en respuestas
    password: string;

    @Column({ name: 'foto_url', type: 'text', nullable: true })
    fotoUrl: string | null;

    @Column({
        type: 'enum',
        enum: AdminRol,
        default: AdminRol.OPERARIO,
    })
    rol: AdminRol;

    @Column({ type: 'boolean', default: true })
    activo: boolean;

    @CreateDateColumn({ name: 'creado_en' })
    creadoEn: Date;



    

    @OneToMany(() => Mensaje, (mensaje) => mensaje.admin)
    mensajes: Mensaje[];

    @OneToMany(() => DespachoMensaje, (despacho) => despacho.admin)
    despachos: DespachoMensaje[];
}