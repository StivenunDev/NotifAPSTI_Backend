import { PartialType } from '@nestjs/mapped-types';
import { CreateDestinoMensajeDto } from './create-destino_mensaje.dto';

export class UpdateDestinoMensajeDto extends PartialType(CreateDestinoMensajeDto) {}
