import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { AdminService } from '../usuarios/services/admin.service';
import { EstudianteService } from '../usuarios/services/estudiante.service';


@Injectable()
    export class AuthService {
    constructor(
        private adminService: AdminService,
        private estudianteService: EstudianteService,
        private jwtService: JwtService,
    ) {}

    // --- Validar Administrador ---
    async validateAdmin(correo: string, pass: string): Promise<any> {
        const admin = await this.adminService.findOneByEmail(correo); // Necesitas crear este método en AdminService
        if (admin && (await bcrypt.compare(pass, admin.password))) {
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { password, ...result } = admin;
        return result;
        }
        return null;
    }

    // --- Validar Estudiante ---
    async validateEstudiante(correo: string, pass: string): Promise<any> {
        const estudiante = await this.estudianteService.findOneByEmail(correo); // Necesitas crear este método en EstudianteService
    if (estudiante && estudiante.password && (await bcrypt.compare(pass, estudiante.password))) {
            // eslint-disable-next-line @typescript-eslint/no-unused-vars
            const { password, ...result } = estudiante;
            return result;
        }
        return null;
        }

    // --- Generar el Token (Login) ---
    async login(user: any, role: 'admin' | 'estudiante') {
        const payload = { 
            sub: user.id || user.id_admin || user.id_estudiantes, // Ajusta según tu entidad
            email: user.correo, 
            role: role 
        };
        
        return {
        access_token: this.jwtService.sign(payload),
        user: user, // Opcional: devolver datos del usuario
        };
    }
}