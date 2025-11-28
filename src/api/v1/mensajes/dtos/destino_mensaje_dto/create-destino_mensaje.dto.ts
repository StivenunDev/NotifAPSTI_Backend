import { IsNumber, IsOptional, IsNotEmpty, ValidateIf } from 'class-validator';

export class CreateDestinoMensajeDto {
    @IsNumber()
    @IsNotEmpty()
    mensajeId: number;

    @IsNumber()
    @IsOptional()
    @ValidateIf((o) => !o.cicloId) // Requerido si cicloId no está presente
    carreraId?: number;

    @IsNumber()
    @IsOptional()
    @ValidateIf((o) => !o.carreraId) // Requerido si carreraId no está presente
    cicloId?: number;
}