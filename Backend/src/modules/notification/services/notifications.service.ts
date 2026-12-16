import { Injectable } from '@nestjs/common';
import {
  NotificationChannel,
  NotificationStatus,
  type Notification,
  type NotificationTier,
} from '@prisma/client';
import type { Paginated } from '../../../common/interfaces/paginated.interface';
import { RealtimeService } from '../../../realtime/realtime.service';
import { NotificationRepository } from '../repositories/notification.repository';
import type { ListNotificationsQueryDto } from '../dto/list-notifications.query.dto';
import type { MarkReadDto } from '../dto/mark-read.dto';

@Injectable()
export class NotificationsService {
  constructor(
    private readonly repo: NotificationRepository,
    private readonly realtime: RealtimeService,
  ) {}

  // Creates a de-duplicated in-app alert for a queue event and pushes it live.
  async createForEvent(params: {
    hospitalId: string;
    userId: string;
    queueEventId: string;
    tier: NotificationTier;
  }): Promise<Notification> {
    const dedupKey = `${params.queueEventId}:${NotificationChannel.in_app}`;
    const notification = await this.repo.upsertForEvent({
      hospitalId: params.hospitalId,
      userId: params.userId,
      queueEventId: params.queueEventId,
      tier: params.tier,
      channel: NotificationChannel.in_app,
      dedupKey,
      status: NotificationStatus.sent,
      sentAt: new Date(),
    });
    this.realtime.emitNotification(params.userId, {
      id: notification.id,
      tier: notification.tier,
      createdAt: notification.createdAt.toISOString(),
    });
    return notification;
  }

  async list(userId: string, query: ListNotificationsQueryDto): Promise<Paginated<Notification>> {
    const { items, total } = await this.repo.listByUser(userId, {
      page: query.page,
      pageSize: query.pageSize,
      status: query.status,
    });
    return {
      items,
      meta: {
        page: query.page,
        pageSize: query.pageSize,
        totalCount: total,
        hasMore: query.page * query.pageSize < total,
      },
    };
  }

  // Phase 7 has no dedicated read flag; "read" is modeled as status=delivered.
  async markRead(userId: string, dto: MarkReadDto): Promise<{ unreadCount: number }> {
    const unreadCount = await this.repo.markDelivered(userId, dto.all ? null : dto.notificationIds ?? []);
    return { unreadCount };
  }
}
