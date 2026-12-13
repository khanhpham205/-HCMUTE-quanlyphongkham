import {
    Body,
    Controller,
    Get,
    Param,
    Patch,
    Post,
    UseGuards,
} from '@nestjs/common';
import { CurrentUser } from '../common/auth/current-user.decorator';
import type { AuthenticatedUser } from '../common/auth/jwt-auth.guard';
import { JwtAuthGuard } from '../common/auth/jwt-auth.guard';
import { RolesGuard } from '../common/auth/roles.guard';
import { Roles } from '../common/auth/roles.decorator';
import { Role } from '../common/auth/roles.enum';
import { AppointmentsService } from './appointments.service';
import { CreateAppointmentDto } from './dto/create-appointment.dto';

@Controller('appointments')
@UseGuards(JwtAuthGuard, RolesGuard)
export class AppointmentsController {
    constructor(private readonly appointmentsService: AppointmentsService) {}

    @Post()
    @Roles(Role.PATIENT)
    create(
        @CurrentUser() user: AuthenticatedUser,
        @Body() dto: CreateAppointmentDto,
    ) {
        return this.appointmentsService.create(user.sub, dto);
    }

    @Get()
    @Roles(Role.PATIENT, Role.DOCTOR, Role.RECEPTIONIST)
    list(@CurrentUser() user: AuthenticatedUser) {
        return this.appointmentsService.listForUser(user);
    }

    @Patch(':id/confirm')
    @Roles(Role.RECEPTIONIST)
    confirm(@Param('id') id: string) {
        return this.appointmentsService.confirm(id);
    }

    @Patch(':id/cancel')
    @Roles(Role.PATIENT, Role.RECEPTIONIST)
    cancel(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
        return this.appointmentsService.cancel(id, user);
    }
}
