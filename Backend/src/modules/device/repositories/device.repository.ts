import { Injectable } from '@nestjs/common';
import type { Device } from '@prisma/client';
import { PrismaService } from '../../../prisma/prisma.service';

@Injectable()
export class DeviceRepository {
  constructor(private readonly prisma: PrismaService) {}

  async register(userId: string, platform: Device['platform'], pushToken?: string): Promise<Device> {
    if (pushToken) {
      return this.prisma.device.upsert({
        where: { pushToken },
        create: { userId, platform, pushToken, isActive: true, lastSeenAt: new Date() },
        update: { userId, platform, isActive: true, lastSeenAt: new Date() },
      });
    }
    return this.prisma.device.create({
      data: { userId, platform, isActive: true, lastSeenAt: new Date() },
    });
  }

  deactivate(userId: string, deviceId: string): Promise<{ count: number }> {
    return this.prisma.device.updateMany({
      where: { id: deviceId, userId },
      data: { isActive: false },
    });
  }
}
