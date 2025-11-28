import { IsString, IsEnum, IsOptional, IsObject, IsNotEmpty } from 'class-validator';

// Es una excelente práctica definir los valores permitidos en un Enum
export enum ProveedorDispositivo {
    FCM = 'FCM',
    APNS = 'APNS',
    WebPush = 'WebPush',
}

export enum TipoDispositivo {
    Android = 'android',
    IOS = 'ios',
    Web = 'web',
}

export class CreateDispositivoDto {

    @IsString()
    @IsNotEmpty()
    token: string;


    @IsEnum(ProveedorDispositivo)
    proveedor: ProveedorDispositivo;


    @IsEnum(TipoDispositivo)
    tipo: TipoDispositivo;


    @IsOptional()
    @IsObject()
    metadata?: object;
}