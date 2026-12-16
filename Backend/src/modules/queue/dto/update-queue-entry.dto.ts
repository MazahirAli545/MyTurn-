import { IsEnum } from 'class-validator';
import { QueueStatus } from '@prisma/client';

export class UpdateQueueEntryDto {
  @IsEnum(QueueStatus)
  status!: QueueStatus;
}
