import {
    Controller,
    Get,
    Post,
    Body,
    Patch,
    Param,
    Delete,
    ParseIntPipe, // o ParseUUIDPipe
    ValidationPipe,
    HttpCode,
    HttpStatus,
} from '@nestjs/common';

import { CreateMensajeDto } from '../dtos/mensaje_dto/historial-mensaje.dto';
import { UpdateMensajeDto } from '../dtos/mensaje_dto/update-mensaje.dto';
import { MensajeService } from '../services/mensaje.service';

@Controller('api/v1/notificaciones/mensaje')
export class MensajeController {
    constructor(private readonly mensajeService: MensajeService) {}

    /**
     * Endpoint principal para crear y programar una nueva notificación.
     * Recibe el DTO compuesto y lo pasa al servicio orquestador
     * para que se ejecute la transacción.
     */
    @Post()
    @HttpCode(HttpStatus.CREATED)
    create(
        @Body(new ValidationPipe()) createMensajeDto: CreateMensajeDto,
    ) {
        // Llama al servicio orquestador que escribimos,
        // el cual maneja la transacción de Mensaje, Despacho y Destinos.
        return this.mensajeService.createMensaje(
        createMensajeDto,
        );
    }

    @Get()
    async findAll() {   
        return await this.mensajeService.findAll();
    }

    @Get(':id')
    async findOne(@Param('id', ParseIntPipe) id: number) {
        return await this.mensajeService.findOne(id);
    }


}