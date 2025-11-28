import { PartialType } from '@nestjs/mapped-types';
import { CreateAdjuntoMensajeDto } from './create-adjunto_mensaje.dto';

export class UpdateAdjuntoMensajeDto extends PartialType(CreateAdjuntoMensajeDto) {}
