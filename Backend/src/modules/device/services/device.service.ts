import { Injectable, NotFoundException } from '@nestjs/common';
import type { Device } from '@prisma/client';
import { DeviceRepository } from '../repositories/device.repository';
import type { RegisterDeviceDto } from '../dto/register-device.dto';

@Injectable()
export class DeviceService {
  constructor(private readonly devices: DeviceRepository) {}

  register(userId: string, dto: RegisterDeviceDto): Promise<Device> {
    return this.devices.register(userId, dto.platform, dto.pushToken);
  }

  async deregister(userId: string, deviceId: string): Promise<void> {
    const result = await this.devices.deactivate(userId, deviceId);
    if (result.count === 0) {
      throw new NotFoundException('not_found');
    }
  }
}
