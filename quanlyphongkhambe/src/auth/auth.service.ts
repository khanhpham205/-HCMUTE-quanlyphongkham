import {
    ConflictException,
    Injectable,
    OnModuleInit,
    UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectModel } from '@nestjs/mongoose';
import { hash, compare } from 'bcryptjs';
import { randomUUID } from 'crypto';
import { Model } from 'mongoose';
import { Role } from '../common/auth/roles.enum';
import { CreateDoctorDto } from '../doctors/dto/create-doctor.dto';
import { User, UserDocument } from '../users/user.schema';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

@Injectable()
export class AuthService implements OnModuleInit {
    constructor(
        @InjectModel(User.name) private readonly userModel: Model<User>,
        private readonly jwtService: JwtService,
    ) {}

    async onModuleInit() {
        const email = process.env.RECEPTIONIST_EMAIL?.toLowerCase();
        const password = process.env.RECEPTIONIST_PASSWORD;
        if (!email && !password) return;
        if (!email || !password || password.length < 8) {
            throw new Error(
                'RECEPTIONIST_EMAIL và RECEPTIONIST_PASSWORD (ít nhất 8 ký tự) phải được cấu hình cùng nhau',
            );
        }

        const existing = await this.userModel.findOne({ email }).exec();
        if (existing) {
            if (existing.role !== Role.RECEPTIONIST) {
                throw new ConflictException(
                    'Email khởi tạo lễ tân đã được dùng cho vai trò khác',
                );
            }
            return;
        }

        await this.userModel.create({
            name: process.env.RECEPTIONIST_NAME ?? 'Nhân viên lễ tân',
            email,
            passwordHash: await hash(password, 12),
            role: Role.RECEPTIONIST,
        });
    }

    async register(dto: RegisterDto) {
        const user = await this.createPatientDocument(dto);
        return this.createSession(user);
    }

    async createPatient(dto: RegisterDto) {
        return this.publicUser(await this.createPatientDocument(dto));
    }

    private async createPatientDocument(dto: RegisterDto) {
        if (await this.userModel.exists({ email: dto.email.toLowerCase() })) {
            throw new ConflictException('Email đã được sử dụng');
        }

        const patient = await this.userModel.create({
            name: dto.name,
            email: dto.email.toLowerCase(),
            passwordHash: await hash(dto.password, 12),
            phone: dto.phone,
            dateOfBirth: dto.dateOfBirth
                ? new Date(dto.dateOfBirth)
                : undefined,
            gender: dto.gender,
            address: dto.address,
            role: Role.PATIENT,
            patientCode: `BN-${randomUUID().slice(0, 8).toUpperCase()}`,
        });
        return patient;
    }

    async login(dto: LoginDto) {
        const user = await this.userModel
            .findOne({ email: dto.email.toLowerCase() })
            .select('+passwordHash')
            .exec();
        if (!user || !(await compare(dto.password, user.passwordHash))) {
            throw new UnauthorizedException(
                'Email hoặc mật khẩu không chính xác',
            );
        }

        return this.createSession(user);
    }

    async createDoctor(dto: CreateDoctorDto) {
        if (await this.userModel.exists({ email: dto.email.toLowerCase() })) {
            throw new ConflictException('Email đã được sử dụng');
        }
        const user = await this.userModel.create({
            name: dto.name,
            email: dto.email.toLowerCase(),
            passwordHash: await hash(dto.password, 12),
            specialty: dto.specialty,
            phone: dto.phone,
            address: dto.address,
            role: Role.DOCTOR,
        });
        return this.publicUser(user);
    }

    private async createSession(user: UserDocument) {
        const accessToken = await this.jwtService.signAsync({
            sub: String(user._id),
            role: user.role,
        });
        return { accessToken, user: this.publicUser(user) };
    }

    private publicUser(user: UserDocument) {
        return {
            id: String(user._id),
            patientCode: user.patientCode,
            name: user.name,
            email: user.email,
            role: user.role,
            phone: user.phone,
            dateOfBirth: user.dateOfBirth,
            gender: user.gender,
            address: user.address,
            specialty: user.specialty,
        };
    }
}
