
import { Injectable, BadRequestException } from '@nestjs/common';
import { diskStorage } from 'multer';
import { extname, join } from 'path';
import * as fs from 'fs';
import type { Request } from 'express';

@Injectable()
export class FileService {
    private readonly baseFolder = './uploads';

    getMulterOptions() {
        return {
        storage: diskStorage({
            destination: (req: Request, file: Express.Multer.File, cb: (error: Error | null, destination: string) => void) => {
            let subFolder = 'others';

            if (file.mimetype.match(/\/(jpg|jpeg|png|gif)$/)) {
                subFolder = 'images';
            } else if (file.mimetype.match(/\/(pdf|doc|docx|xls|xlsx)$/)) {
                subFolder = 'documents';
            }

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
        limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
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
        return `${protocol}://${host}/uploads/${subFolder}/${file.filename}`;
    }

    validateFile(file: Express.Multer.File | undefined): asserts file is Express.Multer.File {
        if (!file) {
        throw new BadRequestException('No se ha subido ningún archivo');
        }
    }
}