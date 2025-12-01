import {
    IsString,
    IsOptional,
    IsNumber,
    IsArray,
    IsBoolean,
    IsDateString,
    ArrayNotEmpty,
    IsNotEmpty,
    ValidateIf,
    IsEnum,
    MaxLength,
} from 'class-validator';

export enum CanalEnum {
    PUSH = 'push',
    IN_APP = 'in-app',
    EMAIL = 'email',
}

export class CreateMensajeDto {
    // --- 1. Sección de 'Mensaje' ---
    @IsString()
    @IsNotEmpty()
    @MaxLength(255)
    titulo: string;

    @IsString()
    @IsNotEmpty()
    cuerpo: string;

    @IsOptional()
    @IsNumber()
    plantillaId?: number;

    @IsOptional()
    @IsArray()
    @IsString({ each: true })
    adjuntos?: string[];

    @IsOptional()
    @IsArray()
    @IsNumber({}, { each: true })
    adjuntoIds?: number[];

    // --- 2. Sección de 'Despacho' ---
    @IsArray()
    @ArrayNotEmpty()
    @IsEnum(CanalEnum, { each: true })
    canales: string[];

    @IsOptional()
    @IsDateString()
    programadoPara?: Date;


    // Añadimos 'adminId' (opcional por ahora, luego vendrá del token)
    @IsOptional()
    @IsNumber()
    adminId?: number;

    // --- 3. Sección de 'Destino' ---
    @IsBoolean()
    enviarATodos: boolean;

    @ValidateIf((o) => o.enviarATodos === false)
    @IsOptional()
    @IsArray()
    @IsNumber({}, { each: true })
    carreraIds?: number[];

    @ValidateIf((o) => o.enviarATodos === false)
    @IsOptional()
    @IsArray()
    @IsNumber({}, { each: true })
    cicloIds?: number[];

    @IsArray()
    @IsOptional()
    @IsNumber({}, { each: true }) // O IsString si tu App los manda como strings
    estudiantesIds?: number[];
}