import { IsString, IsOptional, IsNotEmpty, MaxLength } from 'class-validator';

export class CreateCarreraDto {

    @IsString()
    @IsNotEmpty()
    @MaxLength(100)
    nombre: string;

    
    @IsOptional()
    @IsString()
    @MaxLength(20)
    abreviatura?: string;
}