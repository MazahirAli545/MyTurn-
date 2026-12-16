import { Body, Controller, Get, Param, ParseUUIDPipe, Patch, Post, Query } from '@nestjs/common';
import { PortalManager } from '../../../common/decorators/portal-manager.decorator';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import type { AuthUser } from '../../../common/types/auth-user';
import { PortalService } from '../services/portal.service';
import { UpdatePortalHospitalDto } from '../dto/update-hospital.dto';
import { CreatePortalDepartmentDto } from '../dto/create-department.dto';
import { CreatePortalDoctorDto } from '../dto/create-doctor.dto';
import { UpdatePortalDoctorDto } from '../dto/update-doctor.dto';
import { ListPortalAppointmentsQueryDto } from '../dto/list-appointments.query.dto';

// Hospital manager self-service portal. JWT + hospital_manager role guarded;
// every route is scoped to the caller's own hospital by PortalService.
@Controller('portal')
@PortalManager()
export class PortalController {
  constructor(private readonly portal: PortalService) {}

  @Get('me')
  me(@CurrentUser() user: AuthUser) {
    return this.portal.me(user);
  }

  @Patch('hospital')
  updateHospital(@CurrentUser() user: AuthUser, @Body() dto: UpdatePortalHospitalDto) {
    return this.portal.updateHospital(user, dto);
  }

  @Get('departments')
  listDepartments(@CurrentUser() user: AuthUser) {
    return this.portal.listDepartments(user);
  }

  @Post('departments')
  createDepartment(@CurrentUser() user: AuthUser, @Body() dto: CreatePortalDepartmentDto) {
    return this.portal.createDepartment(user, dto);
  }

  @Get('doctors')
  listDoctors(@CurrentUser() user: AuthUser) {
    return this.portal.listDoctors(user);
  }

  @Post('doctors')
  createDoctor(@CurrentUser() user: AuthUser, @Body() dto: CreatePortalDoctorDto) {
    return this.portal.createDoctor(user, dto);
  }

  @Patch('doctors/:id')
  updateDoctor(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdatePortalDoctorDto,
  ) {
    return this.portal.updateDoctor(user, id, dto);
  }

  @Get('appointments')
  listAppointments(@CurrentUser() user: AuthUser, @Query() query: ListPortalAppointmentsQueryDto) {
    return this.portal.listAppointments(user, query);
  }
}
