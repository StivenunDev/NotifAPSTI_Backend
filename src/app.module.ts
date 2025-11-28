import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ApiModule } from './api/api.module';

import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';
import { ConfigModule } from '@nestjs/config';
import * as Joi from 'joi';


@Module({
  imports: [
        ConfigModule.forRoot({ 
      isGlobal: true,
      // DEFINIMOS EL ESQUEMA DE VALIDACIÓN
      validationSchema: Joi.object({
        // Base de Datos
        DB_HOST: Joi.string().required(),
        DB_PORT: Joi.number().default(3306),
        DB_USERNAME: Joi.string().required(),
        DB_PASSWORD: Joi.string().allow('').default(''),
        DB_DATABASE: Joi.string().required(),

        // JWT (Seguridad)
        JWT_SECRET: Joi.string().required(), // ¡Obligatorio!

        // Validamos que sea un string como "1d", "24h", "60m"
        JWT_EXPIRATION: Joi.string().pattern(/^[0-9]+[smhd]$/).default('24h'), 
        
        // Puerto del servidor
        PORT: Joi.number().default(3000),
        
        MAX_FILE_SIZE: Joi.number().default(5242880),
      }),
    }),
    ServeStaticModule.forRoot({
      rootPath: join(__dirname, '..', 'uploads'), // Carpeta física en el servidor
      serveRoot: '/uploads', // Prefijo en la URL (ej: localhost:3000/uploads/...)
    }),
    ApiModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
