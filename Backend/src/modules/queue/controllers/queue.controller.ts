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
  UseGuards,
} from '@nestjs/common';
import { Role } from '@prisma/client';
import { QueueService } from '../services/queue.service';
import { ArrivalDto } from '../dto/arrival.dto';
import { UpdateQueueEntryDto } from '../dto/update-queue-entry.dto';
import { QueueSessionDto } from '../dto/queue-session.dto';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../../common/guards/roles.guard';
import { Roles } from '../../../common/decorators/roles.decorator';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import type { AuthUser } from '../../../common/types/auth-user';

@Controller('queue')
export class QueueController {
  constructor(private readonly queue: QueueService) {}

  @Get('me')
  @UseGuards(JwtAuthGuard)
  getMine(@CurrentUser() user: AuthUser) {
    return this.queue.getMyQueue(user.userId);
  }

  @Post('me/arrival')
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard)
  arrival(@CurrentUser() user: AuthUser, @Body() dto: ArrivalDto) {
    return this.queue.updateArrival(user.userId, dto.arrivalState);
  }

  @Get('entries/:queueId/timeline')
  @UseGuards(JwtAuthGuard)
  timeline(@Param('queueId', ParseUUIDPipe) queueId: string) {
    return this.queue.getTimeline(queueId);
  }

  @Post(':doctorId/call-next')
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.staff)
  callNext(@Param('doctorId', ParseUUIDPipe) doctorId: string, @CurrentUser() user: AuthUser) {
    return this.queue.callNext(doctorId, user);
  }

  @Patch('entries/:queueId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.staff)
  updateEntry(
    @Param('queueId', ParseUUIDPipe) queueId: string,
    @Body() dto: UpdateQueueEntryDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.queue.updateEntry(queueId, dto.status, user);
  }

  @Post(':doctorId/session')
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.staff)
  session(
    @Param('doctorId', ParseUUIDPipe) doctorId: string,
    @Body() dto: QueueSessionDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.queue.setDoctorSession(doctorId, dto.action, user);
  }
}
