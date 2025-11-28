import { IsString, IsOptional, IsNotEmpty, MaxLength, IsObject } from 'class-validator';

export class CreatePlantillaMensajeDto {

    @IsString()
    @IsNotEmpty()
    @MaxLength(150)
    nombre: string;


    @IsOptional()
    @IsString()
    @MaxLength(255)
    tituloTemplate?: string;

    
    @IsOptional()
    @IsString()
    cuerpoTemplate?: string; // Type 'text' no tiene MaxLength


    @IsOptional()
    @IsObject()
    data?: object;
}