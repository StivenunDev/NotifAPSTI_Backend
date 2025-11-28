import { PartialType } from '@nestjs/mapped-types';
import { CreateDespachoMensajeDto } from './create-despacho_mensaje.dto';

export class UpdateDespachoMensajeDto extends PartialType(CreateDespachoMensajeDto) {}
