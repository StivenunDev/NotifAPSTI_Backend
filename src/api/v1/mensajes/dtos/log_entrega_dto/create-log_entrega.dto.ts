import {
    IsString,
    IsOptional,
    IsNumber,
    IsObject,
    IsNotEmpty,
    IsEnum,
    IsDate,
    IsBoolean,
} from 'class-validator';

export enum EstadoLog {
    PENDIENTE = 'pendiente',
    EXITOSO = 'exitoso',
    FALLIDO = 'fallido',
}

export class CreateLogEntregaDto {
    @IsNumber()
    @IsNotEmpty()
    despachoId: number;

    @IsNumber()
    @IsNotEmpty()
    mensajeId: number;

    @IsNumber()
    @IsOptional()
    estudianteId?: number;

    @IsNumber()
    @IsOptional()
    dispositivoId?: number;

    @IsString()
    @IsNotEmpty()
    canal: string;

    @IsDate()
    @IsOptional()
    fechaIntento?: Date;

    @IsEnum(EstadoLog)
    @IsOptional()
    estado?: EstadoLog = EstadoLog.PENDIENTE;

    @IsString()
    @IsOptional()
    detalleError?: string;

    @IsObject()
    @IsOptional()
    proveedorResponse?: object;

    @IsNumber()
    @IsOptional()
    intento?: number = 1;

    @IsBoolean()
    @IsOptional()
    enviadoATodos?: boolean = false;
}