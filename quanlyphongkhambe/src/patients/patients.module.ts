import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { User, UserSchema } from '../users/user.schema';
import { MongooseModule } from '@nestjs/mongoose';
import { PatientsController } from './patients.controller';
import { PatientsService } from './patients.service';

@Module({
    imports: [
        AuthModule,
        MongooseModule.forFeature([{ name: User.name, schema: UserSchema }]),
    ],
    controllers: [PatientsController],
    providers: [PatientsService],
})
export class PatientsModule {}
