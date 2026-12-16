import { Module } from '@nestjs/common';
import { QueueModule } from '../queue/queue.module';
import { AdminRepository } from './repositories/admin.repository';
import { AdminService } from './services/admin.service';
import { AdminAnalyticsService } from './services/admin-analytics.service';
import { AdminDashboardController } from './controllers/admin-dashboard.controller';
import { AdminCatalogController } from './controllers/admin-catalog.controller';
import { AdminRecordsController } from './controllers/admin-records.controller';
import { AdminQueueController } from './controllers/admin-queue.controller';
import { AdminNotificationsController } from './controllers/admin-notifications.controller';
import { AdminGovernanceController } from './controllers/admin-governance.controller';

// Admin surface (Phase 12): RBAC-guarded management, analytics, governance.
// Reuses QueueService for live control and the global AuditService for hooks.
@Module({
  imports: [QueueModule],
  controllers: [
    AdminDashboardController,
    AdminCatalogController,
    AdminRecordsController,
    AdminQueueController,
    AdminNotificationsController,
    AdminGovernanceController,
  ],
  providers: [AdminService, AdminAnalyticsService, AdminRepository],
})
export class AdminModule {}
