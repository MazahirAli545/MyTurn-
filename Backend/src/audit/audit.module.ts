import { Global, Module } from '@nestjs/common';
import { AuditService } from './audit.service';

// Global so any module (admin, future hooks) can record audit entries.
@Global()
@Module({
  providers: [AuditService],
  exports: [AuditService],
})
export class AuditModule {}
