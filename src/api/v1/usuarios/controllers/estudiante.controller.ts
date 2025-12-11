import {
    Controller,
    Get,
    Post,
    Body,
    Patch,
    Param,
    Delete,
    ValidationPipe,
    ParseIntPipe,
    HttpCode,
    HttpStatus,
} from '@nestjs/common';

import { EstudianteService } from '../services/estudiante.service';
import { CreateEstudianteDto } from '../dtos/create-estudiante.dto';
import { UpdateEstudianteDto } from '../dtos/update-estudiante.dto';


import { CreateMatriculaDto } from '../../matricula/dtos/create-matricula.dto';
import { CreateDispositivoDto } from '../../dispositivo/dtos/create-dispositivo.dto';
import { DeregisterDeviceDto } from '../../dispositivo/dtos/desregistrar-dispositivo.dto';




@Controller('api/v1/estudiantes')
export class EstudianteController {
    constructor(
        private readonly estudianteService: EstudianteService,
    ) {}

    //  * Endpoint para crear un nuevo estudiante.
    //  * Ruta: POST /estudiantes
    @Post() 
    @HttpCode(HttpStatus.CREATED)
    async create(
        @Body(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }))
        createEstudianteDto: CreateEstudianteDto,
    ) {
        return await this.estudianteService.create(createEstudianteDto);
    }

    //  * Endpoint para obtener todos los estudiantes.
    //  * Ruta: GET /estudiantes
    @Get()
    async findAll() {
        return await this.estudianteService.findAll();
    }

    //  * Endpoint para obtener un estudiante por ID.
    //  * Ruta: GET /estudiantes/:id
    @Get(':id')
    async findOne(@Param('id', ParseIntPipe) id: number) {
        return await this.estudianteService.findOne(id);
    }

    //  * Endpoint para actualizar un estudiante por ID.
    //  * Ruta: PATCH /estudiantes/:id
    @Patch(':id')
    async update(
        @Param('id', ParseIntPipe) id: number,
        @Body(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }))
        updateEstudianteDto: UpdateEstudianteDto,
    ) {
        return await this.estudianteService.update(id, updateEstudianteDto);
    }

    //  * Endpoint para eliminar un estudiante por ID.
    //  * Ruta: DELETE /estudiantes/:id
    @Delete(':id')
    @HttpCode(HttpStatus.NO_CONTENT)
    async remove(@Param('id', ParseIntPipe) id: number) {
        await this.estudianteService.remove(id);
        // ✅ Sin return: 204 No Content no debe tener cuerpo
    }




    
    // --- Métodos de Orquestación (Funcionalidad) ---

    //  * Endpoint para matricular a un estudiante (Admin)
    //  * Ruta: POST /api/v1/estudiantes/:id/matricula
    @Post(':id/matricula')
    @HttpCode(HttpStatus.CREATED)
    // @UseGuards(AdminAuthGuard) // <-- Proteger esta ruta
    createMatricula(
        @Param('id', ParseIntPipe) id: number,
        @Body(new ValidationPipe()) createMatriculaDto: CreateMatriculaDto,
    ) {
        // Llama al servicio orquestador, que valida los IDs
        return this.estudianteService.createMatricula(id, createMatriculaDto);
    }


    //Endpoint para que un ESTUDIANTE (logueado) registre su dispositivo
    //Ruta: POST /api/v1/estudiantes/registrar-dispositivo

    @Post('registrar-dispositivo')
    @HttpCode(HttpStatus.OK)
    // @UseGuards(JwtAuthGuard) // <-- ¡PROTEGER ESTA RUTA!
    registerDevice(
        // @Req() req: RequestWithUser, // <-- Descomentar con Auth
        @Body(new ValidationPipe()) createDispositivoDto: CreateDispositivoDto,
    ) {
        // --- LÍNEA DE PRUEBA (BORRAR DESPUÉS) ---
        const estudianteId_temporal = 1;
        // --- FIN LÍNEA DE PRUEBA ---

        // const estudianteId = req.user.id; // <-- Usar esto con Auth
        return this.estudianteService.registerDevice(
        estudianteId_temporal,
        createDispositivoDto,
        );
    }

    //Endpoint para que un ESTUDIANTE (logueado) desregistre su dispositivo
    //Ruta: POST /api/v1/estudiantes/desregistrar-dispositivo

    @Post('desregistrar-dispositivo')
    @HttpCode(HttpStatus.OK)
    // @UseGuards(JwtAuthGuard) // <-- Proteger esta ruta
    deregisterDevice(
        @Body(new ValidationPipe()) deregisterDeviceDto: DeregisterDeviceDto,
    ) {
        return this.estudianteService.deregisterDevice(
        deregisterDeviceDto.token,
        );
    }

    @Get(':id/mensajes')
    async getMensajesDelEstudiante(@Param('id', ParseIntPipe) id: number) {
        return this.estudianteService.getInbox(id);
    }
}