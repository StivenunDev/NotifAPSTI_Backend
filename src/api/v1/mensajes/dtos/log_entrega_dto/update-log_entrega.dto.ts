import { PartialType } from '@nestjs/mapped-types';
import { CreateLogEntregaDto } from './create-log_entrega.dto';

export class UpdateLogEntregaDto extends PartialType(CreateLogEntregaDto) {}
