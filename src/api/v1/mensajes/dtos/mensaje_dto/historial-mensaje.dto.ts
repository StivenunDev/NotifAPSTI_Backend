import {
    IsString,
    IsOptional,
    IsNumber,
    IsArray,
    IsBoolean,
    IsEnum,
    IsNotEmpty,
    MaxLength,
    IsObject,
    IsUrl,
    Min
} from 'class-validator';

export enum EstadoMensaje {
    BORRADOR = 'borrador',
    PUBLICADO = 'publicado',
    ARCHIVADO = 'archivado',
}

export class HistorialMensajeDto {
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
    @IsObject() // O IsArray() si 'canalesPreferidos' es un array de strings
    canalesPreferidos?: object;

    @IsOptional()
    @IsBoolean()
    publico?: boolean = false;

    // a partir del usuario logueado, por eso no suele ser obligatorio aquí.
    @IsOptional()
    @IsNumber()
    @Min(1, { message: 'El adminId debe ser un ID válido (mayor a 0)' })
    adminId?: number;

    @IsOptional()
    @IsEnum(EstadoMensaje)
    estado?: EstadoMensaje = EstadoMensaje.BORRADOR;


    @IsOptional()
    @IsArray()
    @IsString({ each: true }) // Valida que cada item sea un string
    estudiantesIds?: string[];

    @IsOptional()
    @IsArray()
    @IsString({ each: true })
    canales?: string[];

    @IsOptional()
    @IsArray()
//     @IsUrl({ 
//     require_tld: false, // Permite IPs (192.168...) y 'localhost'
//     require_protocol: true, // Exige http:// o https://
//     allow_underscores: true 
// }, { each: true })

    adjuntos?: string[];
}