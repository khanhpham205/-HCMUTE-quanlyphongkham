import {
    BadRequestException,
    Injectable,
    NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { AuthenticatedUser } from '../common/auth/jwt-auth.guard';
import {
    Appointment,
    AppointmentStatus,
} from '../appointments/appointment.schema';
import { Role } from '../common/auth/roles.enum';
import { MedicalRecord } from './medical-record.schema';
import { CreateMedicalRecordDto } from './dto/create-medical-record.dto';

@Injectable()
export class MedicalRecordsService {
    constructor(
        @InjectModel(MedicalRecord.name)
        private readonly recordModel: Model<MedicalRecord>,
        @InjectModel(Appointment.name)
        private readonly appointmentModel: Model<Appointment>,
    ) {}

    async create(doctorId: string, dto: CreateMedicalRecordDto) {
        const appointment = await this.appointmentModel.findOne({
            _id: dto.appointmentId,
            doctorId,
        });
        if (!appointment) {
            throw new NotFoundException('Không tìm thấy lịch khám của bác sĩ');
        }
        if (appointment.status !== AppointmentStatus.CONFIRMED) {
            throw new BadRequestException(
                'Chỉ có thể cập nhật kết quả cho lịch đã xác nhận',
            );
        }
        if (await this.recordModel.exists({ appointmentId: appointment._id })) {
            throw new BadRequestException('Lịch khám đã có kết quả');
        }

        const record = await this.recordModel.create({
            appointmentId: appointment._id,
            patientId: appointment.patientId,
            doctorId: appointment.doctorId,
            diagnosis: dto.diagnosis,
            prescription: dto.prescription,
            notes: dto.notes,
        });
        await this.appointmentModel.updateOne(
            { _id: appointment._id, status: AppointmentStatus.CONFIRMED },
            { $set: { status: AppointmentStatus.COMPLETED } },
        );
        return record;
    }

    listForUser(user: AuthenticatedUser) {
        const filter =
            user.role === Role.PATIENT
                ? { patientId: user.sub }
                : { doctorId: user.sub };
        return this.recordModel
            .find(filter)
            .populate('patientId', 'patientCode name')
            .populate('doctorId', 'name specialty')
            .populate('appointmentId', 'scheduledAt reason')
            .sort({ createdAt: -1 })
            .lean()
            .exec();
    }
}
