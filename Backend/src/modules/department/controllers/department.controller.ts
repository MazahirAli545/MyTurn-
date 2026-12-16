import { Controller, Get, Param, ParseUUIDPipe, UseGuards } from '@nestjs/common';
import { DepartmentService } from '../services/department.service';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';

@Controller('hospitals/:hospitalId/departments')
@UseGuards(JwtAuthGuard)
export class DepartmentController {
  constructor(private readonly departments: DepartmentService) {}

  @Get()
  list(@Param('hospitalId', ParseUUIDPipe) hospitalId: string) {
    return this.departments.listByHospital(hospitalId);
  }
}
