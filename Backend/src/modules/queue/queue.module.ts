import { Module } from '@nestjs/common';
import { NotificationModule } from '../notification/notification.module';
import { QueueController } from './controllers/queue.controller';
import { QueueService } from './services/queue.service';
import { QueueRepository } from './repositories/queue.repository';

@Module({
  imports: [NotificationModule],
  controllers: [QueueController],
  providers: [QueueService, QueueRepository],
  exports: [QueueService],
})
export class QueueModule {}
