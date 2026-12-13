import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
import { Role } from '../common/auth/roles.enum';

export type UserDocument = HydratedDocument<User>;

@Schema({ timestamps: true })
export class User {
    @Prop({ required: true, trim: true })
    name!: string;

    @Prop({ required: true, unique: true, lowercase: true, trim: true })
    email!: string;

    @Prop({ required: true, select: false })
    passwordHash!: string;

    @Prop({ required: true, enum: Role, default: Role.PATIENT })
    role!: Role;

    @Prop({ unique: true, sparse: true, index: true })
    patientCode?: string;

    @Prop({ trim: true })
    phone?: string;

    @Prop()
    dateOfBirth?: Date;

    @Prop({ enum: ['male', 'female', 'other'] })
    gender?: string;

    @Prop({ trim: true })
    address?: string;

    @Prop({ trim: true })
    specialty?: string;
}

export const UserSchema = SchemaFactory.createForClass(User);
