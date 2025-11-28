import { IsString, IsNotEmpty } from 'class-validator';

export class DeregisterDeviceDto {
    @IsString()
    @IsNotEmpty({ message: 'El token de dispositivo no puede estar vacío' })
    token: string;
}