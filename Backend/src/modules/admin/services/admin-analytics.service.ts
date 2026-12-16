import { Injectable } from '@nestjs/common';
import {
  AdminRepository,
  type DashboardCounts,
  type QueueEntryRow,
  type QueueOverviewRow,
} from '../repositories/admin.repository';

@Injectable()
export class AdminAnalyticsService {
  constructor(private readonly repo: AdminRepository) {}

  async dashboard(): Promise<{ counts: DashboardCounts; queues: QueueOverviewRow[] }> {
    const [counts, queues] = await Promise.all([this.repo.counts(), this.repo.queueOverview()]);
    return { counts, queues };
  }

  queueOverview(): Promise<QueueOverviewRow[]> {
    return this.repo.queueOverview();
  }

  activeEntries(): Promise<QueueEntryRow[]> {
    return this.repo.listActiveQueueEntries();
  }
}
