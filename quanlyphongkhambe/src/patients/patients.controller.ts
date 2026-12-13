import {
    Body,
    Controller,
    Get,
    Param,
    Patch,
    Post,
    UseGuards,
} from '@nestjs/common';
import { RegisterDto } from '../auth/dto/register.dto';
import { CurrentUser } from '../common/auth/current-user.decorator';
import type { AuthenticatedUser } from '../common/auth/jwt-auth.guard';
import { JwtAuthGuard } from '../common/auth/jwt-auth.guard';
import { RolesGuard } from '../common/auth/roles.guard';
import { Roles } from '../common/auth/roles.decorator';
import { Role } from '../common/auth/roles.enum';
import { UpdatePatientDto } from './dto/update-patient.dto';
import { PatientsService } from './patients.service';

@Controller('patients')
@UseGuards(JwtAuthGuard, RolesGuard)
export class PatientsController {
    constructor(private readonly patientsService: PatientsService) {}

    @Post()
    @Roles(Role.RECEPTIONIST)
    createPatient(@Body() dto: RegisterDto) {
        return this.patientsService.createPatient(dto);
    }

    @Get('me')
    @Roles(Role.PATIENT)
    getProfile(@CurrentUser() user: AuthenticatedUser) {
        return this.patientsService.getProfile(user);
    }

    @Get()
    @Roles(Role.DOCTOR, Role.RECEPTIONIST)
    listPatients() {
        return this.patientsService.listPatients();
    }

    @Patch(':id')
    @Roles(Role.RECEPTIONIST)
    updatePatient(@Param('id') id: string, @Body() dto: UpdatePatientDto) {
        return this.patientsService.updatePatient(id, dto);
    }
}
