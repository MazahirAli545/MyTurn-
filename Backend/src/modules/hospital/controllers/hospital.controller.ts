import { Controller, Get, Param, ParseUUIDPipe, Query, UseGuards } from '@nestjs/common';
import { HospitalService } from '../services/hospital.service';
import { ListHospitalsQueryDto } from '../dto/list-hospitals.query.dto';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';

@Controller('hospitals')
@UseGuards(JwtAuthGuard)
export class HospitalController {
  constructor(private readonly hospitals: HospitalService) {}

  @Get()
  list(@Query() query: ListHospitalsQueryDto) {
    return this.hospitals.list(query);
  }

  @Get(':hospitalId')
  getOne(@Param('hospitalId', ParseUUIDPipe) hospitalId: string) {
    return this.hospitals.getById(hospitalId);
  }
}
