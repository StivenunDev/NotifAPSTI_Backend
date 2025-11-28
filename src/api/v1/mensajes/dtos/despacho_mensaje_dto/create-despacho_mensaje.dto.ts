import {
    IsString,
    IsOptional,
    IsNumber,
    IsArray,
    IsBoolean,
    IsDateString,
    IsNotEmpty,
    IsObject,
    IsEnum,
} from 'class-validator';

export enum EstadoDespacho {
    PROGRAMADO = 'programado',
    ENVIANDO = 'enviando',
    COMPLETADO = 'completado',
    CANCELADO = 'cancelado',
}

export class CreateDespachoMensajeDto {
    @IsNumber()
    @IsNotEmpty()
    mensajeId: number;

    @IsArray()
    @IsNotEmpty()
    canales: string[]; // Tu entidad espera 'string[]'

    @IsOptional()
    @IsDateString()
    programadoPara?: Date;

    @IsOptional()
    @IsEnum(EstadoDespacho)
    estado?: EstadoDespacho = EstadoDespacho.PROGRAMADO;

    @IsOptional()
    @IsBoolean()
    enviarATodos?: boolean = false;

    @IsOptional()
    @IsObject()
    filtrosMetadata?: object ;

    @IsOptional()
    @IsNumber()
    adminId?: number;
}