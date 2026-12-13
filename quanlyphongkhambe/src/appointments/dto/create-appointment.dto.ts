import { IsMongoId, IsString, IsDateString } from 'class-validator';

export class CreateAppointmentDto {
    @IsMongoId()
    doctorId!: string;

    @IsDateString()
    scheduledAt!: string;

    @IsString()
    reason!: string;
}
