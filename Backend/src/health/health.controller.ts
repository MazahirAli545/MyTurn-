import { Controller, Get } from '@nestjs/common';

// Health endpoints for load balancers and readiness gating (Phase 8 system).
@Controller('health')
export class HealthController {
  @Get('live')
  live(): { status: string } {
    return { status: 'ok' };
  }

  @Get('ready')
  ready(): { status: string } {
    // Dependency checks (database, cache) are added in a later phase.
    return { status: 'ready' };
  }
}
