import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { CurrentUser } from '../common/auth/current-user.decorator';
import type { AuthenticatedUser } from '../common/auth/jwt-auth.guard';
import { JwtAuthGuard } from '../common/auth/jwt-auth.guard';
import { RolesGuard } from '../common/auth/roles.guard';
import { Roles } from '../common/auth/roles.decorator';
import { Role } from '../common/auth/roles.enum';
import { CreateMedicalRecordDto } from './dto/create-medical-record.dto';
import { MedicalRecordsService } from './medical-records.service';

@Controller('medical-records')
@UseGuards(JwtAuthGuard, RolesGuard)
export class MedicalRecordsController {
    constructor(private readonly recordsService: MedicalRecordsService) {}

    @Post()
    @Roles(Role.DOCTOR)
    create(
        @CurrentUser() user: AuthenticatedUser,
        @Body() dto: CreateMedicalRecordDto,
    ) {
        return this.recordsService.create(user.sub, dto);
    }

    @Get()
    @Roles(Role.PATIENT, Role.DOCTOR)
    list(@CurrentUser() user: AuthenticatedUser) {
        return this.recordsService.listForUser(user);
    }
}
