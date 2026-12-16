import { Controller, Get } from '@nestjs/common';
import { AdminOnly } from '../../../common/decorators/admin-only.decorator';
import { AdminAnalyticsService } from '../services/admin-analytics.service';

@Controller('admin/dashboard')
@AdminOnly()
export class AdminDashboardController {
  constructor(private readonly analytics: AdminAnalyticsService) {}

  @Get()
  dashboard() {
    return this.analytics.dashboard();
  }
}
