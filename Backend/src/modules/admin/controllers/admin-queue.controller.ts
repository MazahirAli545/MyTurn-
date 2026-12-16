import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
} from '@nestjs/common';
import { AdminOnly } from '../../../common/decorators/admin-only.decorator';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import type { AuthUser } from '../../../common/types/auth-user';
import { AdminAnalyticsService } from '../services/admin-analytics.service';
import { QueueService } from '../../queue/services/queue.service';
import { UpdateQueueEntryDto } from '../../queue/dto/update-queue-entry.dto';
import { QueueSessionDto } from '../../queue/dto/queue-session.dto';

@Controller('admin/queues')
@AdminOnly()
export class AdminQueueController {
  constructor(
    private readonly analytics: AdminAnalyticsService,
    private readonly queue: QueueService,
  ) {}

  @Get()
  overview() {
    return this.analytics.queueOverview();
  }

  @Get('entries')
  entries() {
    return this.analytics.activeEntries();
  }

  @Post(':doctorId/call-next')
  @HttpCode(HttpStatus.OK)
  callNext(@Param('doctorId', ParseUUIDPipe) doctorId: string, @CurrentUser() user: AuthUser) {
    return this.queue.callNext(doctorId, user);
  }

  @Patch('entries/:queueId')
  updateEntry(
    @Param('queueId', ParseUUIDPipe) queueId: string,
    @Body() dto: UpdateQueueEntryDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.queue.updateEntry(queueId, dto.status, user);
  }

  @Post(':doctorId/session')
  @HttpCode(HttpStatus.OK)
  session(
    @Param('doctorId', ParseUUIDPipe) doctorId: string,
    @Body() dto: QueueSessionDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.queue.setDoctorSession(doctorId, dto.action, user);
  }
}
