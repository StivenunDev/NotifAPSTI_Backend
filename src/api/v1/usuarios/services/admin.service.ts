import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Admin } from '../entities/admin.entity';
import { CreateAdminDto } from '../dtos/create-admin.dto';
import { UpdateAdminDto } from '../dtos/update-admin.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AdminService {
    constructor(
        @InjectRepository(Admin)
        private readonly adminRepository: Repository<Admin>,
    ) {}

    async create(createAdminDto: CreateAdminDto): Promise<Admin> {
        // Hashear contraseña
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(createAdminDto.password, salt);

        const admin = this.adminRepository.create({
        ...createAdminDto,
        password: hashedPassword,
        });
        

        try {
        return await this.adminRepository.save(admin);
        } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            throw new ConflictException('El correo ya existe');
        }
        throw error;
        }
    }

    findAll() {
        return this.adminRepository.find();
    }

    async findOne(id: number) {
        const admin = await this.adminRepository.findOneBy({ id });
        if (!admin) throw new NotFoundException(`Admin #${id} no encontrado`);
        return admin;
    }

    // Método especial para el Login (AuthModule)
    async findOneByEmail(correo: string) {
        return this.adminRepository.findOne({ where: { correo } });
    }

    async update(id: number, updateAdminDto: UpdateAdminDto) {
        // Si viene password, hay que hashearla de nuevo
        if (updateAdminDto.password) {
        const salt = await bcrypt.genSalt(10);
        updateAdminDto.password = await bcrypt.hash(updateAdminDto.password, salt);
        }
        
        const admin = await this.adminRepository.preload({ id, ...updateAdminDto });
        if (!admin) throw new NotFoundException(`Admin #${id} no encontrado`);
        
        return this.adminRepository.save(admin);
    }

    async remove(id: number) {
        const admin = await this.findOne(id);
        return this.adminRepository.remove(admin);
    }
}