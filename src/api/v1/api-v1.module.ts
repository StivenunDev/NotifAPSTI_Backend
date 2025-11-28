
import { Module } from '@nestjs/common';

// usuarios
import { EstudianteService } from './usuarios/services/estudiante.service';
import { AdminService } from './usuarios/services/admin.service';
import { AdminController } from './usuarios/controllers/admin.controller';
import { EstudianteController } from './usuarios/controllers/estudiante.controller';

//mensaje
import { MensajeController } from './mensajes/controllers/mensaje.controller';
import { PlantillaMensajeController } from './mensajes/controllers/plantilla-mensaje.controller';

// auth
import { AuthController } from './auth/auth.controller';

// common
import { FileController } from './common/file/file.controller';
import { FirebaseService } from './common/firebase/firebase.service';

/////
import { CarreraService } from './carrera/carrera.service';
import { CicloService } from './ciclo/ciclo.service';
import { DispositivoService } from './dispositivo/dispositivo.service';
import { MatriculaService } from './matricula/matricula.service';
import { DatabaseModule } from './database/database.module';

@Module({
    imports: [DatabaseModule],
    controllers: [
        AdminController,
        EstudianteController,
        MensajeController,
        PlantillaMensajeController,
        AuthController,
        FileController,
    ],
    providers: [
        AdminService,
        EstudianteService,
        DispositivoService,
        MatriculaService,
        CarreraService,
        CicloService,
        FirebaseService
        
    ], 
})
export class ApiV1Module {}