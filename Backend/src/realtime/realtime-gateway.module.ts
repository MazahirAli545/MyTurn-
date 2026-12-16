import { Module } from '@nestjs/common';
import { QueueModule } from '../modules/queue/queue.module';
import { RealtimeGateway } from './realtime.gateway';

// Hosts the Socket.IO gateway. Imports QueueModule for snapshots; RealtimeService
// (emitter) and JwtService are global, so no cyclic imports are introduced.
@Module({
  imports: [QueueModule],
  providers: [RealtimeGateway],
})
export class RealtimeGatewayModule {}
