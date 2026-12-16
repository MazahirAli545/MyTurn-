import { Controller, Get, Query } from '@nestjs/common';
import { AdminOnly } from '../../../common/decorators/admin-only.decorator';
import { AdminService } from '../services/admin.service';
import { AdminListQueryDto } from '../dto/admin-list.query.dto';

@Controller('admin')
@AdminOnly()
export class AdminRecordsController {
  constructor(private readonly admin: AdminService) {}

  @Get('patients')
  listPatients(@Query() query: AdminListQueryDto) {
    return this.admin.listPatients(query);
  }

  @Get('appointments')
  listAppointments(@Query() query: AdminListQueryDto) {
    return this.admin.listAppointments(query);
  }
}
