import { Body, Controller, Get, Param, ParseUUIDPipe, Patch, Post, Query } from '@nestjs/common';
import { AdminOnly } from '../../../common/decorators/admin-only.decorator';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import type { AuthUser } from '../../../common/types/auth-user';
import { AdminService } from '../services/admin.service';
import { AdminListQueryDto } from '../dto/admin-list.query.dto';
import { CreateHospitalDto } from '../dto/create-hospital.dto';
import { UpdateHospitalDto } from '../dto/update-hospital.dto';
import { CreateDepartmentDto } from '../dto/create-department.dto';
import { CreateDoctorDto } from '../dto/create-doctor.dto';
import { UpdateDoctorDto } from '../dto/update-doctor.dto';
import { CreateManagerDto } from '../dto/create-manager.dto';

@Controller('admin')
@AdminOnly()
export class AdminCatalogController {
  constructor(private readonly admin: AdminService) {}

  @Get('hospitals')
  listHospitals(@Query() query: AdminListQueryDto) {
    return this.admin.listHospitals(query);
  }

  @Post('hospitals')
  createHospital(@CurrentUser() user: AuthUser, @Body() dto: CreateHospitalDto) {
    return this.admin.createHospital(user, dto);
  }

  @Patch('hospitals/:id')
  updateHospital(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateHospitalDto,
  ) {
    return this.admin.updateHospital(user, id, dto);
  }

  @Post('hospitals/:hospitalId/managers')
  upsertManager(
    @CurrentUser() user: AuthUser,
    @Param('hospitalId', ParseUUIDPipe) hospitalId: string,
    @Body() dto: CreateManagerDto,
  ) {
    return this.admin.upsertHospitalManager(user, hospitalId, dto);
  }

  @Get('hospitals/:hospitalId/departments')
  listDepartments(@Param('hospitalId', ParseUUIDPipe) hospitalId: string) {
    return this.admin.listDepartments(hospitalId);
  }

  @Post('hospitals/:hospitalId/departments')
  createDepartment(
    @CurrentUser() user: AuthUser,
    @Param('hospitalId', ParseUUIDPipe) hospitalId: string,
    @Body() dto: CreateDepartmentDto,
  ) {
    return this.admin.createDepartment(user, hospitalId, dto);
  }

  @Patch('departments/:id')
  updateDepartment(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: CreateDepartmentDto,
  ) {
    return this.admin.updateDepartment(user, id, dto);
  }

  @Get('doctors')
  listDoctors(@Query() query: AdminListQueryDto) {
    return this.admin.listDoctors(query);
  }

  @Post('doctors')
  createDoctor(@CurrentUser() user: AuthUser, @Body() dto: CreateDoctorDto) {
    return this.admin.createDoctor(user, dto);
  }

  @Patch('doctors/:id')
  updateDoctor(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateDoctorDto,
  ) {
    return this.admin.updateDoctor(user, id, dto);
  }
}
