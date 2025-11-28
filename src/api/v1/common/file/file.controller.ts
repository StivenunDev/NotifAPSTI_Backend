// file.controller.ts
import {
    Controller,
    Post,
    UseInterceptors,
    UploadedFile,
    Req,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import type { Request } from 'express';
import { FileService } from './file.service';

@Controller('api/v1/files')
    export class FileController {
    constructor(private readonly fileService: FileService) {}

    @Post('upload')
    @UseInterceptors(FileInterceptor('file', this.fileService.getMulterOptions()))
    uploadFile(@UploadedFile() file: Express.Multer.File, @Req() req: Request) {
        this.fileService.validateFile(file);

        const secureUrl = this.fileService.generateFileUrl(file, req);

        return {
        message: 'Archivo subido y organizado exitosamente',
        url: secureUrl,
        };
    }
}