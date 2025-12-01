import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MulterModule } from '@nestjs/platform-express';

// Entidades
import { Admin } from './usuarios/entities/admin.entity';
import { Estudiante } from './usuarios/entities/estudiante.entity';
import { Mensaje } from './mensajes/entities/mensaje.entity';
import { PlantillaMensaje } from './mensajes/entities/plantilla_mensaje';
import { Dispositivo } from './dispositivo/dispositivo.entity';
import { Matricula } from './matricula/matricula.entity';
import { Carrera } from './carrera/carrera.entity';
import { Ciclo } from './ciclo/ciclo.entity';
import { AdjuntoMensaje } from './mensajes/entities/adjunto_mensaje.entity';
import { DespachoMensaje } from './mensajes/entities/despacho_mensaje.entity';
import { DestinoMensaje } from './mensajes/entities/destino_mensaje.entity';
import { LogEntrega } from './mensajes/entities/log_entrega.entity';

// Controladores
import { AdminController } from './usuarios/controllers/admin.controller';
import { EstudianteController } from './usuarios/controllers/estudiante.controller';
import { MensajeController } from './mensajes/controllers/mensaje.controller';
import { PlantillaMensajeController } from './mensajes/controllers/plantilla-mensaje.controller';
import { AuthController } from './auth/auth.controller';
import { FileController } from './common/file/file.controller';

// Servicios
import { AdminService } from './usuarios/services/admin.service';
import { EstudianteService } from './usuarios/services/estudiante.service';
import { MensajeService } from './mensajes/services/mensaje.service';
import { PlantillaMensajeService } from './mensajes/services/plantilla_mensaje.service';
import { AdjuntoMensajeService } from './mensajes/services/adjunto_mensaje.service';
import { DespachoMensajeService } from './mensajes/services/despacho_mensaje.service';
import { DestinoMensajeService } from './mensajes/services/destino_mensaje.service';
import { LogEntregaService } from './mensajes/services/log_entrega.service';
import { DispositivoService } from './dispositivo/dispositivo.service';
import { MatriculaService } from './matricula/matricula.service';
import { CarreraService } from './carrera/carrera.service';
import { CicloService } from './ciclo/ciclo.service';
import { FirebaseService } from './common/firebase/firebase.service';
import { AuthService } from './auth/auth.service';
import { JwtService } from '@nestjs/jwt'; // Necesario para AuthService
import { FileService } from './common/file/file.service'; // Necesario para FileController

import { DatabaseModule } from './database/database.module';

@Module({
    imports: [
        DatabaseModule,
        TypeOrmModule.forFeature([
            Admin,
            Estudiante,
            Mensaje,
            PlantillaMensaje,
            Dispositivo,
            Matricula,
            Carrera,
            Ciclo,
            AdjuntoMensaje,
            DespachoMensaje,
            DestinoMensaje,
            LogEntrega
        ]),
        JwtModule.registerAsync({
            imports: [ConfigModule],
            inject: [ConfigService],
            useFactory: async (configService: ConfigService) => ({
                secret: configService.getOrThrow('JWT_SECRET'), // Lee del .env
                signOptions: { 
                    expiresIn: configService.get('JWT_EXPIRATION', '24h') 
                },
            }),
        }),
        MulterModule.registerAsync({
            useClass: FileService,
        }),
    ],
    controllers: [
        AdminController,
        EstudianteController,
        MensajeController,
        PlantillaMensajeController,
        AuthController,
        FileController,
    ],
    providers: [
        // Servicios de usuarios/auth
        AdminService,
        EstudianteService,
        AuthService,

        // Servicios académicos/dispositivos
        DispositivoService,
        MatriculaService,
        CarreraService,
        CicloService,

        // Servicios de mensajería (Faltaban estos en tu archivo original)
        MensajeService,
        PlantillaMensajeService,
        AdjuntoMensajeService,
        DespachoMensajeService,
        DestinoMensajeService,
        LogEntregaService,

        // Common
        FirebaseService,
        FileService // Faltaba el proveedor para FileController
    ],
    exports: [
        AdminService,
        EstudianteService,
        DispositivoService,
        JwtModule, // Es buena práctica exportarlo si otros módulos lo necesitan
    ]
})
export class ApiV1Module {}