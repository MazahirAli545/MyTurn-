import { Injectable } from '@nestjs/common';
import {
  NotificationStatus,
  Prisma,
  type Notification,
} from '@prisma/client';
import { PrismaService } from '../../../prisma/prisma.service';

const UNREAD_STATUSES: NotificationStatus[] = [NotificationStatus.pending, NotificationStatus.sent];

@Injectable()
export class NotificationRepository {
  constructor(private readonly prisma: PrismaService) {}

  async listByUser(
    userId: string,
    args: { page: number; pageSize: number; status?: NotificationStatus },
  ): Promise<{ items: Notification[]; total: number }> {
    const where: Prisma.NotificationWhereInput = {
      userId,
      ...(args.status ? { status: args.status } : {}),
    };
    const [items, total] = await this.prisma.$transaction([
      this.prisma.notification.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (args.page - 1) * args.pageSize,
        take: args.pageSize,
      }),
      this.prisma.notification.count({ where }),
    ]);
    return { items, total };
  }

  upsertForEvent(data: Prisma.NotificationUncheckedCreateInput): Promise<Notification> {
    return this.prisma.notification.upsert({
      where: { dedupKey: data.dedupKey },
      create: data,
      update: {},
    });
  }

  async markDelivered(userId: string, ids: string[] | null): Promise<number> {
    await this.prisma.notification.updateMany({
      where: {
        userId,
        status: { in: UNREAD_STATUSES },
        ...(ids ? { id: { in: ids } } : {}),
      },
      data: { status: NotificationStatus.delivered },
    });
    return this.unreadCount(userId);
  }

  unreadCount(userId: string): Promise<number> {
    return this.prisma.notification.count({ where: { userId, status: { in: UNREAD_STATUSES } } });
  }
}
