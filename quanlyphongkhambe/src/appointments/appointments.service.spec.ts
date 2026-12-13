import { ConflictException } from '@nestjs/common';
import type { Model } from 'mongoose';
import type { User } from '../users/user.schema';
import { AppointmentStatus } from './appointment.schema';
import type { Appointment } from './appointment.schema';
import { AppointmentsService } from './appointments.service';

jest.mock('@nestjs/mongoose', () => {
    const decorator = () => () => undefined;
    return {
        InjectModel: decorator,
        Prop: decorator,
        Schema: decorator,
        SchemaFactory: { createForClass: () => ({}) },
    };
});

jest.mock('mongoose', () => ({
    Types: { ObjectId: class ObjectId {} },
}));

describe('AppointmentsService', () => {
    let service: AppointmentsService;
    let appointmentModel: {
        exists: jest.Mock;
        create: jest.Mock;
    };
    let userModel: {
        findOne: jest.Mock;
    };

    beforeEach(() => {
        appointmentModel = {
            exists: jest.fn().mockResolvedValue(null),
            create: jest.fn().mockResolvedValue({ _id: 'appointment-id' }),
        };
        userModel = {
            findOne: jest.fn().mockResolvedValue({ _id: 'doctor-id' }),
        };
        service = new AppointmentsService(
            appointmentModel as unknown as Model<Appointment>,
            userModel as unknown as Model<User>,
        );
    });

    it('rejects a booking when the doctor or patient has an overlapping active appointment', async () => {
        appointmentModel.exists.mockResolvedValue({ _id: 'existing-id' });

        await expect(
            service.create('patient-id', {
                doctorId: 'doctor-id',
                scheduledAt: '2026-12-14T09:00:00.000Z',
                reason: 'Khám tổng quát',
            }),
        ).rejects.toBeInstanceOf(ConflictException);

        expect(appointmentModel.exists).toHaveBeenCalledWith({
            status: {
                $in: [
                    AppointmentStatus.PENDING,
                    AppointmentStatus.CONFIRMED,
                ],
            },
            scheduledAt: {
                $lt: new Date('2026-12-14T09:30:00.000Z'),
                $gt: new Date('2026-12-14T08:30:00.000Z'),
            },
            $or: [
                { doctorId: 'doctor-id' },
                { patientId: 'patient-id' },
            ],
        });
        expect(appointmentModel.create).not.toHaveBeenCalled();
    });

    it('allows booking when there is no overlapping active appointment', async () => {
        await service.create('patient-id', {
            doctorId: 'doctor-id',
            scheduledAt: '2026-12-14T09:00:00.000Z',
            reason: 'Khám tổng quát',
        });

        expect(appointmentModel.create).toHaveBeenCalledWith(
            expect.objectContaining({
                patientId: 'patient-id',
                doctorId: 'doctor-id',
                scheduledAt: new Date('2026-12-14T09:00:00.000Z'),
                status: AppointmentStatus.PENDING,
            }),
        );
    });
});
