import { Injectable, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config'; // Importamos ConfigService
import { MulterOptionsFactory } from '@nestjs/platform-express'; // Interfaz necesaria
import { MulterOptions } from '@nestjs/platform-express/multer/interfaces/multer-options.interface';
import { diskStorage } from 'multer';
import { extname, join } from 'path';
import * as fs from 'fs';
import type { Request } from 'express';

@Injectable()
export class FileService implements MulterOptionsFactory {
    // Definimos la carpeta base como propiedad de la clase (accesible con 'this')
    private readonly baseFolder = './uploads';

    constructor(
        // Inyectamos ConfigService. Ahora puedes leer variables de entorno aquí.
        private readonly configService: ConfigService 
    ) {}

    // Este es el método que NestJS buscará automáticamente
    createMulterOptions(): MulterOptions {
        // Ejemplo de uso de DI: Leer el tamaño máximo desde variables de entorno
        // Si no existe la variable, usamos 5MB por defecto.
        const maxSize = this.configService.get<number>('MAX_FILE_SIZE') ?? 5 * 1024 * 1024;

        return {
            storage: diskStorage({
                destination: (req: Request, file: Express.Multer.File, cb: (error: Error | null, destination: string) => void) => {
                    let subFolder = 'others';

                    if (file.mimetype.match(/\/(jpg|jpeg|png|gif)$/)) {
                        subFolder = 'images';
                    } else if (file.mimetype.match(/\/(pdf|doc|docx|xls|xlsx)$/)) {
                        subFolder = 'documents';
                    }

                    // Ahora podemos usar 'this.baseFolder' sin problemas
                    const uploadPath = join(this.baseFolder, subFolder);

                    if (!fs.existsSync(uploadPath)) {
                        fs.mkdirSync(uploadPath, { recursive: true });
                    }

                    cb(null, uploadPath);
                },
                filename: (req: Request, file: Express.Multer.File, cb: (error: Error | null, filename: string) => void) => {
                    const randomName = Array(32)
                        .fill(null)
                        .map(() => Math.round(Math.random() * 16).toString(16))
                        .join('');
                    cb(null, `${randomName}${extname(file.originalname)}`);
                },
            }),
            limits: { fileSize: maxSize }, // Usamos la variable dinámica
        };
    }

    generateFileUrl(file: Express.Multer.File, req: Request): string {
        let subFolder = 'others';
        if (file.mimetype.match(/\/(jpg|jpeg|png|gif)$/)) {
            subFolder = 'images';
        } else if (file.mimetype.match(/\/(pdf|doc|docx|xls|xlsx)$/)) {
            subFolder = 'documents';
        }

        const protocol = req.protocol;
        const host = req.get('host');
        // Asumimos que la carpeta uploads se sirve estáticamente en la raíz
        return `${protocol}://${host}/uploads/${subFolder}/${file.filename}`;
    }

    validateFile(file: Express.Multer.File | undefined): asserts file is Express.Multer.File {
        if (!file) {
            throw new BadRequestException('No se ha subido ningún archivo');
        }
    }
}