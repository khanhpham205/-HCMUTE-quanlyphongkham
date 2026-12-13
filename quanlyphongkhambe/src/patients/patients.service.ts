import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { AuthService } from '../auth/auth.service';
import { RegisterDto } from '../auth/dto/register.dto';
import { AuthenticatedUser } from '../common/auth/jwt-auth.guard';
import { Role } from '../common/auth/roles.enum';
import { User } from '../users/user.schema';
import { UpdatePatientDto } from './dto/update-patient.dto';

@Injectable()
export class PatientsService {
    constructor(
        @InjectModel(User.name) private readonly userModel: Model<User>,
        private readonly authService: AuthService,
    ) {}

    createPatient(dto: RegisterDto) {
        return this.authService.createPatient(dto);
    }

    async getProfile(user: AuthenticatedUser) {
        const patient = await this.userModel
            .findOne({ _id: user.sub, role: Role.PATIENT })
            .select('-passwordHash')
            .lean()
            .exec();
        if (!patient) throw new NotFoundException('Không tìm thấy bệnh nhân');
        return patient;
    }

    listPatients() {
        return this.userModel
            .find({ role: Role.PATIENT })
            .select('-passwordHash')
            .lean()
            .exec();
    }

    async updatePatient(id: string, dto: UpdatePatientDto) {
        const update = {
            ...dto,
            dateOfBirth: dto.dateOfBirth
                ? new Date(dto.dateOfBirth)
                : undefined,
        };
        const patient = await this.userModel
            .findOneAndUpdate(
                { _id: id, role: Role.PATIENT },
                { $set: update },
                { new: true, runValidators: true },
            )
            .select('-passwordHash')
            .lean()
            .exec();
        if (!patient) throw new NotFoundException('Không tìm thấy bệnh nhân');
        return patient;
    }
}
