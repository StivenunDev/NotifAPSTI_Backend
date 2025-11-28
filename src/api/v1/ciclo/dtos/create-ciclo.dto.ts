import { IsString, IsOptional, IsNotEmpty, MaxLength } from 'class-validator';

export class CreateCicloDto {

    @IsString()
    @IsNotEmpty()
    @MaxLength(50)
    nombre: string;

    @IsOptional()
    @IsString()
    @MaxLength(255)
    descripcion?: string;
}