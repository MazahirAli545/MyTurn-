import { Controller, Get, Param, ParseUUIDPipe, Query, UseGuards } from '@nestjs/common';
import { DoctorService } from '../services/doctor.service';
import { ListDoctorsQueryDto } from '../dto/list-doctors.query.dto';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';

@Controller()
@UseGuards(JwtAuthGuard)
export class DoctorController {
  constructor(private readonly doctors: DoctorService) {}

  @Get('hospitals/:hospitalId/doctors')
  list(
    @Param('hospitalId', ParseUUIDPipe) hospitalId: string,
    @Query() query: ListDoctorsQueryDto,
  ) {
    return this.doctors.listByHospital(hospitalId, query);
  }

  @Get('doctors/:doctorId/status')
  status(@Param('doctorId', ParseUUIDPipe) doctorId: string) {
    return this.doctors.getStatus(doctorId);
  }
}
