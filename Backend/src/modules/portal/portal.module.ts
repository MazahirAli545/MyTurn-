import { Module } from '@nestjs/common';
import { PortalController } from './controllers/portal.controller';
import { PortalService } from './services/portal.service';
import { PortalRepository } from './repositories/portal.repository';

// Hospital manager portal: a role-scoped surface where a hospital_manager
// manages only their own hospital (User.hospitalId). Reuses the global Prisma
// and Audit modules; no admin privileges required.
@Module({
  controllers: [PortalController],
  providers: [PortalService, PortalRepository],
})
export class PortalModule {}
