import { Controller, Post, Body, UnauthorizedException } from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginDto } from './login.dto';

@Controller('api/v1/auth')
export class AuthController {
    constructor(private readonly authService: AuthService) {}

    @Post('login/admins')
    async loginAdmin(@Body() loginDto: LoginDto) {
        const user = await this.authService.validateAdmin(loginDto.correo, loginDto.password);
        if (!user) {
        throw new UnauthorizedException('Credenciales inválidas');
        }
        return this.authService.login(user, 'admin');
    }

    @Post('login/estudiantes')
    async loginEstudiante(@Body() loginDto: LoginDto) {
        const user = await this.authService.validateEstudiante(loginDto.correo, loginDto.password);
        if (!user) {
        throw new UnauthorizedException('Credenciales inválidas');
        }
        return this.authService.login(user, 'estudiante');
    }
}