import { PartialType } from '@nestjs/mapped-types';
import { CreateMensajeDto } from './historial-mensaje.dto';

export class UpdateMensajeDto extends PartialType(CreateMensajeDto) {}
