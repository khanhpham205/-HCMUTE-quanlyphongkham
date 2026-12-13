import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthModule } from '../auth/auth.module';
import {
    Appointment,
    AppointmentSchema,
} from '../appointments/appointment.schema';
import { MedicalRecord, MedicalRecordSchema } from './medical-record.schema';
import { MedicalRecordsController } from './medical-records.controller';
import { MedicalRecordsService } from './medical-records.service';

@Module({
    imports: [
        AuthModule,
        MongooseModule.forFeature([
            { name: MedicalRecord.name, schema: MedicalRecordSchema },
            { name: Appointment.name, schema: AppointmentSchema },
        ]),
    ],
    controllers: [MedicalRecordsController],
    providers: [MedicalRecordsService],
})
export class MedicalRecordsModule {}
