import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../common/auth/jwt-auth.guard';
import { RolesGuard } from '../common/auth/roles.guard';
import { Roles } from '../common/auth/roles.decorator';
import { Role } from '../common/auth/roles.enum';
import { CreateDoctorDto } from './dto/create-doctor.dto';
import { DoctorsService } from './doctors.service';

@Controller('doctors')
@UseGuards(JwtAuthGuard, RolesGuard)
export class DoctorsController {
    constructor(private readonly doctorsService: DoctorsService) {}

    @Get()
    @Roles(Role.PATIENT, Role.DOCTOR, Role.RECEPTIONIST)
    listDoctors() {
        return this.doctorsService.listDoctors();
    }

    @Post()
    @Roles(Role.RECEPTIONIST)
    createDoctor(@Body() dto: CreateDoctorDto) {
        return this.doctorsService.createDoctor(dto);
    }
}
