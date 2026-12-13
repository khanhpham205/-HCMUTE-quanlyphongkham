import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type AppointmentDocument = HydratedDocument<Appointment>;

export enum AppointmentStatus {
    PENDING = 'pending',
    CONFIRMED = 'confirmed',
    CANCELLED = 'cancelled',
    COMPLETED = 'completed',
}

@Schema({ timestamps: true })
export class Appointment {
    @Prop({ type: Types.ObjectId, ref: 'User', required: true, index: true })
    patientId!: Types.ObjectId;

    @Prop({ type: Types.ObjectId, ref: 'User', required: true, index: true })
    doctorId!: Types.ObjectId;

    @Prop({ required: true, type: Date, index: true })
    scheduledAt!: Date;

    @Prop({ required: true, trim: true })
    reason!: string;

    @Prop({
        required: true,
        enum: AppointmentStatus,
        default: AppointmentStatus.PENDING,
    })
    status!: AppointmentStatus;
}

export const AppointmentSchema = SchemaFactory.createForClass(Appointment);
