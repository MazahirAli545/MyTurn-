import { Global, Module } from '@nestjs/common';
import { RealtimeService } from './realtime.service';

// Global emitter module (no dependencies) so any service can broadcast without
// importing the gateway. This keeps the realtime layer free of DI cycles.
@Global()
@Module({
  providers: [RealtimeService],
  exports: [RealtimeService],
})
export class RealtimeModule {}
