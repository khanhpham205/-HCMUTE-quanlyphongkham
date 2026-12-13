import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type MedicalRecordDocument = HydratedDocument<MedicalRecord>;

@Schema({ timestamps: true })
export class MedicalRecord {
    @Prop({
        type: Types.ObjectId,
        ref: 'Appointment',
        required: true,
        unique: true,
    })
    appointmentId!: Types.ObjectId;

    @Prop({ type: Types.ObjectId, ref: 'User', required: true, index: true })
    patientId!: Types.ObjectId;

    @Prop({ type: Types.ObjectId, ref: 'User', required: true, index: true })
    doctorId!: Types.ObjectId;

    @Prop({ required: true, trim: true })
    diagnosis!: string;

    @Prop({ trim: true })
    prescription?: string;

    @Prop({ trim: true })
    notes?: string;
}

export const MedicalRecordSchema = SchemaFactory.createForClass(MedicalRecord);
