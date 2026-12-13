import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { AuthService } from '../auth/auth.service';
import { Role } from '../common/auth/roles.enum';
import { User } from '../users/user.schema';
import { CreateDoctorDto } from './dto/create-doctor.dto';

@Injectable()
export class DoctorsService {
    constructor(
        @InjectModel(User.name) private readonly userModel: Model<User>,
        private readonly authService: AuthService,
    ) {}

    listDoctors() {
        return this.userModel
            .find({ role: Role.DOCTOR })
            .select('name specialty phone address')
            .lean()
            .exec();
    }

    createDoctor(dto: CreateDoctorDto) {
        return this.authService.createDoctor(dto);
    }
}
