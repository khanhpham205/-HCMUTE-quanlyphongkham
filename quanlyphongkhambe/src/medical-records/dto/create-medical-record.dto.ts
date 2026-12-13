import { IsMongoId, IsOptional, IsString } from 'class-validator';

export class CreateMedicalRecordDto {
    @IsMongoId()
    appointmentId!: string;

    @IsString()
    diagnosis!: string;

    @IsOptional()
    @IsString()
    prescription?: string;

    @IsOptional()
    @IsString()
    notes?: string;
}
