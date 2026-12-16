import {
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  OnGatewayDisconnect,
  OnGatewayInit,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import type { Server, Socket } from 'socket.io';
import { RealtimeService } from './realtime.service';
import { QueueService } from '../modules/queue/services/queue.service';
import type { AuthUser } from '../common/types/auth-user';

interface HandshakePayload {
  sub: string;
  role: AuthUser['role'];
  hospitalId: string | null;
}

// Live-queue gateway. Authenticates the handshake, scopes rooms per provider,
// and serves a snapshot on join. Business events are emitted by services via
// RealtimeService; correctness comes from snapshots, not a perfect stream.
@WebSocketGateway({ path: '/realtime', cors: { origin: '*' } })
export class RealtimeGateway implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server!: Server;

  constructor(
    private readonly realtime: RealtimeService,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
    private readonly queue: QueueService,
  ) {}

  afterInit(server: Server): void {
    this.realtime.setServer(server);
  }

  async handleConnection(client: Socket): Promise<void> {
    const token = this.extractToken(client);
    if (!token) {
      client.disconnect(true);
      return;
    }
    try {
      const payload = await this.jwt.verifyAsync<HandshakePayload>(token, {
        secret: this.config.get<string>('jwt.accessSecret'),
      });
      client.data.user = {
        userId: payload.sub,
        role: payload.role,
        hospitalId: payload.hospitalId,
      } satisfies AuthUser;
      await client.join(`user:${payload.sub}`);
    } catch {
      client.disconnect(true);
    }
  }

  handleDisconnect(_client: Socket): void {
    // Socket.IO cleans up room membership automatically on disconnect.
  }

  @SubscribeMessage('queue.join')
  async joinQueueRoom(
    @ConnectedSocket() client: Socket,
    @MessageBody() body: { doctorId: string },
  ): Promise<{ event: string; data: unknown }> {
    await client.join(`provider:${body.doctorId}`);
    return { event: 'queue.snapshot', data: await this.queue.snapshotForDoctor(body.doctorId) };
  }

  @SubscribeMessage('queue.leave')
  async leaveQueueRoom(
    @ConnectedSocket() client: Socket,
    @MessageBody() body: { doctorId: string },
  ): Promise<{ event: string; data: unknown }> {
    await client.leave(`provider:${body.doctorId}`);
    return { event: 'queue.left', data: { doctorId: body.doctorId } };
  }

  @SubscribeMessage('heartbeat')
  heartbeat(): { event: string; data: unknown } {
    return { event: 'heartbeat', data: { ok: true, at: new Date().toISOString() } };
  }

  private extractToken(client: Socket): string | undefined {
    const auth = client.handshake.auth as { token?: string } | undefined;
    if (auth?.token) {
      return auth.token;
    }
    const header = client.handshake.headers['authorization'];
    if (typeof header === 'string' && header.startsWith('Bearer ')) {
      return header.slice('Bearer '.length);
    }
    return undefined;
  }
}
