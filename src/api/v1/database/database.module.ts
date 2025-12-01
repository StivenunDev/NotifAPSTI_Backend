// src/database/database.module.ts
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
    imports: [
        TypeOrmModule.forRootAsync({
            imports: [ConfigModule],
            inject: [ConfigService],
            useFactory: (configService: ConfigService) => ({
                type: 'mysql',
                host: configService.get('DB_HOST', 'localhost'),
                port: parseInt(configService.get('DB_PORT', '3306'), 10),
                username: configService.get('DB_USERNAME', 'root'),
                password: configService.get('DB_PASSWORD', ''),
                database: configService.get('DB_DATABASE', 'notificacionapsti_bd_v2'),
                autoLoadEntities: true,
                synchronize: false,
                logging: configService.get('DB_LOGGING', 'false') === 'true',
            }),
        }),
    ],
    exports:[TypeOrmModule]
})
export class DatabaseModule {}