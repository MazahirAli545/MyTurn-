import { Controller, Get, Query } from '@nestjs/common';
import { AdminOnly } from '../../../common/decorators/admin-only.decorator';
import { AdminService } from '../services/admin.service';
import { AdminListQueryDto } from '../dto/admin-list.query.dto';

@Controller('admin')
@AdminOnly()
export class AdminNotificationsController {
  constructor(private readonly admin: AdminService) {}

  @Get('notifications')
  listNotifications(@Query() query: AdminListQueryDto) {
    return this.admin.listNotifications(query);
  }
}
