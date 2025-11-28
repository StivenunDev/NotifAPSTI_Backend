import { PartialType } from '@nestjs/mapped-types';
import { CreatePlantillaMensajeDto } from './create-plantilla_mensaje.dto';

export class UpdatePlantillaMensajeDto extends PartialType(CreatePlantillaMensajeDto) {}
