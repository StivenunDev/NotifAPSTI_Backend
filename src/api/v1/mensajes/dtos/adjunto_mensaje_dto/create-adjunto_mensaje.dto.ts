import {
    IsString,
    IsOptional,
    IsNumber,
    IsObject,
    IsNotEmpty,
    IsUrl,
} from 'class-validator';

export class CreateAdjuntoMensajeDto {
    @IsNumber()
    @IsOptional() // El mensaje se puede asignar después
    mensajeId?: number;

    @IsString()
    @IsNotEmpty()
    nombreOriginal: string;

    @IsString()
    // Esto { require_tld: false} permite subir archivos ya que localhost NO tiene un dominio de nivel superior (TLD) como .com, .net, .pe.
    @IsUrl({require_tld: false}, { message: 'La fotoUrl debe ser una dirección URL válida' }) // Asegurarnos que sea una URL válida
    @IsNotEmpty()
    url: string;

    @IsString()
    @IsOptional()
    contentType?: string;

    @IsNumber()
    @IsOptional()
    tamanoBytes?: number;

    @IsOptional()
    @IsObject()
    metadata?: object; // DTO SÍ acepta 'undefined' (por el '?')
}