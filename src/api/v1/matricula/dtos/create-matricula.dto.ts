import { IsString, IsOptional, IsNotEmpty, IsNumber, IsDateString, IsEnum } from 'class-validator';

export enum EstadoMatricula {
    ACTIVO = 'activo',
    INACTIVO = 'inactivo',
    }

    export class CreateMatriculaDto {

    @IsNumber()
    @IsNotEmpty()
    estudianteId: number;

    @IsNumber()
    @IsNotEmpty()
    carreraId: number;

    
    @IsNumber()
    @IsNotEmpty()
    cicloId: number;


    @IsOptional()
    @IsDateString()
    fechaMatricula?: Date;

    @IsOptional()
    @IsEnum(EstadoMatricula)
    estado?: EstadoMatricula = EstadoMatricula.ACTIVO;
}