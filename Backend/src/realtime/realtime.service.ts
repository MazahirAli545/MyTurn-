import { Injectable } from '@nestjs/common';
import type { Server } from 'socket.io';

// Holds the Socket.IO server and provides room-scoped emit helpers.
// Services inject this to broadcast; the gateway sets the server on init.
@Injectable()
export class RealtimeService {
  private server: Server | null = null;

  setServer(server: Server): void {
    this.server = server;
  }

  private providerRoom(doctorId: string): string {
    return `provider:${doctorId}`;
  }

  private userRoom(userId: string): string {
    return `user:${userId}`;
  }

  emitQueueUpdated(doctorId: string, payload: unknown): void {
    this.server?.to(this.providerRoom(doctorId)).emit('queue.updated', payload);
  }

  emitTokenChanged(doctorId: string, payload: unknown): void {
    this.server?.to(this.providerRoom(doctorId)).emit('token.changed', payload);
  }

  emitDoctorStatusChanged(doctorId: string, payload: unknown): void {
    this.server?.to(this.providerRoom(doctorId)).emit('doctor.status_changed', payload);
  }

  emitAppointmentUpdated(userId: string, payload: unknown): void {
    this.server?.to(this.userRoom(userId)).emit('appointment.updated', payload);
  }

  emitNotification(userId: string, payload: unknown): void {
    this.server?.to(this.userRoom(userId)).emit('notification.received', payload);
  }
}
