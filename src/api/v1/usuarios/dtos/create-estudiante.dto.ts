import { IsString, IsEmail, IsOptional, IsBoolean, IsNotEmpty, MaxLength,MinLength,IsUrl } from 'class-validator';

export class CreateEstudianteDto {

    @IsString()
    @IsNotEmpty()
    @MaxLength(100)
    nombres: string;


    @IsString()
    @IsNotEmpty()
    @MaxLength(100)
    apellidos: string;


    @IsEmail()
    @IsOptional()
    @MaxLength(150)
    correo?: string;
    
    @IsString()
    @IsNotEmpty()
    @MinLength(8, { message: 'La contraseña debe tener al menos 8 caracteres' })
    password: string;

    @IsOptional()
    @IsString()
    // Esto { require_tld: false} permite subir archivos ya que localhost NO tiene un dominio de nivel superior (TLD) como .com, .net, .pe.
    @IsUrl({require_tld: false}, { message: 'La fotoUrl debe ser una dirección URL válida' })
    fotoUrl?: string;


    @IsOptional()
    @IsBoolean()
    activo?: boolean = true;


    @IsOptional()
    @IsBoolean()
    pushConsent?: boolean = true;
}