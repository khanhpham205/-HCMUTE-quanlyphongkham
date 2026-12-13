import {
    BadRequestException,
    ConflictException,
    Injectable,
    NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { AuthenticatedUser } from '../common/auth/jwt-auth.guard';
import { Role } from '../common/auth/roles.enum';
import { User } from '../users/user.schema';
import { Appointment, AppointmentStatus } from './appointment.schema';
import { CreateAppointmentDto } from './dto/create-appointment.dto';

const APPOINTMENT_DURATION_MS = 30 * 60 * 1000;

@Injectable()
export class AppointmentsService {
    constructor(
        @InjectModel(Appointment.name)
        private readonly appointmentModel: Model<Appointment>,
        @InjectModel(User.name) private readonly userModel: Model<User>,
    ) {}

    async create(patientId: string, dto: CreateAppointmentDto) {
        const doctor = await this.userModel.findOne({
            _id: dto.doctorId,
            role: Role.DOCTOR,
        });
        if (!doctor) throw new NotFoundException('Không tìm thấy bác sĩ');

        const scheduledAt = new Date(dto.scheduledAt);
        const overlappingAppointment = await this.appointmentModel.exists({
            status: {
                $in: [
                    AppointmentStatus.PENDING,
                    AppointmentStatus.CONFIRMED,
                ],
            },
            scheduledAt: {
                $lt: new Date(
                    scheduledAt.getTime() + APPOINTMENT_DURATION_MS,
                ),
                $gt: new Date(
                    scheduledAt.getTime() - APPOINTMENT_DURATION_MS,
                ),
            },
            $or: [{ doctorId: dto.doctorId }, { patientId }],
        });
        if (overlappingAppointment) {
            throw new ConflictException(
                'Bác sĩ hoặc bệnh nhân đã có lịch khám trùng khung giờ',
            );
        }

        return this.appointmentModel.create({
            patientId,
            doctorId: dto.doctorId,
            scheduledAt,
            reason: dto.reason,
            status: AppointmentStatus.PENDING,
        });
    }

    listForUser(user: AuthenticatedUser) {
        const filter =
            user.role === Role.PATIENT
                ? { patientId: user.sub }
                : user.role === Role.DOCTOR
                  ? { doctorId: user.sub }
                  : {};
        return this.appointmentModel
            .find(filter)
            .populate('patientId', 'patientCode name phone')
            .populate('doctorId', 'name specialty')
            .sort({ scheduledAt: 1 })
            .lean()
            .exec();
    }

    async confirm(id: string) {
        const appointment = await this.appointmentModel
            .findOneAndUpdate(
                { _id: id, status: AppointmentStatus.PENDING },
                { $set: { status: AppointmentStatus.CONFIRMED } },
                { new: true },
            )
            .exec();
        if (!appointment) {
            throw new NotFoundException('Không tìm thấy lịch chờ xác nhận');
        }
        return appointment;
    }

    async cancel(id: string, user: AuthenticatedUser) {
        const filter: Record<string, unknown> = {
            _id: id,
            status: {
                $in: [AppointmentStatus.PENDING, AppointmentStatus.CONFIRMED],
            },
        };
        if (user.role === Role.PATIENT) filter.patientId = user.sub;

        const appointment = await this.appointmentModel
            .findOneAndUpdate(
                filter,
                { $set: { status: AppointmentStatus.CANCELLED } },
                { new: true },
            )
            .exec();
        if (!appointment) {
            const exists = await this.appointmentModel.exists({ _id: id });
            if (!exists)
                throw new NotFoundException('Không tìm thấy lịch khám');
            throw new BadRequestException(
                'Lịch khám không thuộc bệnh nhân hoặc không thể hủy',
            );
        }
        return appointment;
    }
}
