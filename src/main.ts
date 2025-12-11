import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // 1. Configuración Global de Pipes (Validaciones)
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // 2. Configuración de Swagger
  const config = new DocumentBuilder()
    .setTitle('API Notificaciones APSTI')
    .setDescription('Documentación de la API para gestión de estudiantes y notificaciones')
    .setVersion('1.0')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('docs', app, document);

  // Habilitar CORS es vital para que no rechace peticiones por origen
  app.enableCors(); 

  // --- CORRECCIÓN AQUÍ ---
  // Agregamos '0.0.0.0' como segundo parámetro
  await app.listen(process.env.PORT ?? 3000, '0.0.0.0');
  
  console.log(`Servidor corriendo en: ${await app.getUrl()}`);
  
}
bootstrap();
