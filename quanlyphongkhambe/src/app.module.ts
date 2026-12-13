import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AppointmentsModule } from './appointments/appointments.module';
import { AuthModule } from './auth/auth.module';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { DoctorsModule } from './doctors/doctors.module';
import { MedicalRecordsModule } from './medical-records/medical-records.module';
import { PatientsModule } from './patients/patients.module';
import { ConfigModule, ConfigService } from '@nestjs/config';

@Module({
    imports: [
        ConfigModule.forRoot({ isGlobal: true }),
        MongooseModule.forRootAsync({
            imports: [ConfigModule],
            useFactory: (configService: ConfigService) => ({
                uri: configService.get<string>('MONGODB_URI'),
                serverSelectionTimeoutMS: 5000,
            }),
            inject: [ConfigService],
        }),
        AuthModule,
        PatientsModule,
        DoctorsModule,
        AppointmentsModule,
        MedicalRecordsModule,
    ],
    controllers: [AppController],
    providers: [AppService],
})
export class AppModule {}
