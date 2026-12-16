import {
  ConflictException,
  Injectable,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import {
  ArrivalState,
  DoctorAvailability,
  QueueEventType,
  QueueStatus,
  type Appointment,
} from '@prisma/client';
import { RealtimeService } from '../../../realtime/realtime.service';
import { NotificationsService } from '../../notification/services/notifications.service';
import type { AuthUser } from '../../../common/types/auth-user';
import {
  QueueRepository,
  type QueueWithDoctor,
  type QueueWithRelations,
} from '../repositories/queue.repository';

const DEFAULT_CONSULT_SECONDS = 480;

export interface QueueSnapshot {
  queueId: string;
  doctorId: string;
  yourToken: string;
  currentToken: string | null;
  patientsAhead: number;
  position: number;
  etaSeconds: number;
  expectedCallAt: string;
  doctorStatus: DoctorAvailability;
  status: QueueStatus;
  arrivalState: ArrivalState;
  updatedAt: string;
}

export interface ProviderSnapshot {
  doctorId: string;
  currentToken: string | null;
  waitingCount: number;
  doctorStatus: DoctorAvailability;
  updatedAt: string;
}

export interface QueueEntryView {
  queueId: string;
  token: string;
  status: QueueStatus;
  arrivalState: ArrivalState;
  doctorId: string;
}

@Injectable()
export class QueueService {
  constructor(
    private readonly queue: QueueRepository,
    private readonly realtime: RealtimeService,
    private readonly notifications: NotificationsService,
  ) {}

  // Creates the queue entry for a new appointment and records the joined event.
  async createEntryForAppointment(appointment: Appointment): Promise<QueueEntryView> {
    const sequence = await this.queue.nextQueueSequence(appointment.doctorId);
    const token = `A-${sequence.toString()}`;
    const entry = await this.queue.create({
      hospitalId: appointment.hospitalId,
      doctorId: appointment.doctorId,
      appointmentId: appointment.id,
      patientId: appointment.patientId,
      token,
      sequence,
      status: QueueStatus.waiting,
    });
    await this.queue.createEvent({
      hospitalId: entry.hospitalId,
      queueId: entry.id,
      eventType: QueueEventType.joined,
      nextStatus: QueueStatus.waiting,
      actorRole: 'patient',
      actorUserId: null,
      sequence: 1n,
    });
    await this.broadcastProvider(appointment.doctorId);
    return this.toView(entry.id, token, QueueStatus.waiting, ArrivalState.remote, appointment.doctorId);
  }

  async getMyQueue(userId: string): Promise<QueueSnapshot> {
    const entry = await this.queue.findActiveByUser(userId);
    if (!entry) {
      throw new NotFoundException('queue_entry_not_found');
    }
    return this.buildSnapshot(entry);
  }

  async updateArrival(userId: string, arrivalState: ArrivalState): Promise<QueueSnapshot> {
    const entry = await this.queue.findActiveByUser(userId);
    if (!entry) {
      throw new NotFoundException('queue_entry_not_found');
    }
    if (entry.arrivalState === arrivalState && arrivalState === ArrivalState.arrived) {
      throw new ConflictException('already_arrived');
    }
    await this.queue.updateEntry(entry.id, { arrivalState });
    await this.broadcastProvider(entry.doctorId);
    return this.buildSnapshot({ ...entry, arrivalState });
  }

  async callNext(doctorId: string, actor: AuthUser): Promise<QueueEntryView> {
    const next = await this.queue.findNextWaiting(doctorId);
    if (!next) {
      throw new ConflictException('queue_empty');
    }
    const eventSeq = await this.queue.nextEventSequence(next.id);
    await this.queue.updateEntry(next.id, { status: QueueStatus.called, calledAt: new Date() });
    const event = await this.queue.createEvent({
      hospitalId: next.hospitalId,
      queueId: next.id,
      eventType: QueueEventType.called,
      prevStatus: next.status,
      nextStatus: QueueStatus.called,
      actorUserId: actor.userId,
      actorRole: actor.role,
      sequence: eventSeq,
    });
    this.realtime.emitTokenChanged(doctorId, { doctorId, currentToken: next.token });
    await this.broadcastProvider(doctorId);
    this.realtime.emitAppointmentUpdated(next.patient.userId, {
      appointmentId: next.appointmentId,
      status: 'called',
    });
    await this.notifications.createForEvent({
      hospitalId: next.hospitalId,
      userId: next.patient.userId,
      queueEventId: event.id,
      tier: 'called',
    });
    return this.toView(next.id, next.token, QueueStatus.called, next.arrivalState, doctorId);
  }

  async updateEntry(queueId: string, nextStatus: QueueStatus, actor: AuthUser): Promise<QueueEntryView> {
    const entry = await this.queue.findById(queueId);
    if (!entry) {
      throw new NotFoundException('queue_entry_not_found');
    }
    this.assertTransition(entry.status, nextStatus);
    const eventSeq = await this.queue.nextEventSequence(entry.id);
    const patch: Record<string, unknown> = { status: nextStatus };
    if (nextStatus === QueueStatus.completed) {
      patch.completedAt = new Date();
    }
    await this.queue.updateEntry(entry.id, patch);
    await this.queue.createEvent({
      hospitalId: entry.hospitalId,
      queueId: entry.id,
      eventType: this.eventTypeFor(nextStatus),
      prevStatus: entry.status,
      nextStatus,
      actorUserId: actor.userId,
      actorRole: actor.role,
      sequence: eventSeq,
    });
    if (this.isTerminal(nextStatus)) {
      await this.archive(entry, nextStatus);
    }
    await this.broadcastProvider(entry.doctorId);
    return this.toView(entry.id, entry.token, nextStatus, entry.arrivalState, entry.doctorId);
  }

  async setDoctorSession(
    doctorId: string,
    action: 'open' | 'pause' | 'resume' | 'close',
    _actor: AuthUser,
  ): Promise<{ doctorId: string; availability: DoctorAvailability }> {
    const availability: DoctorAvailability =
      action === 'pause'
        ? DoctorAvailability.paused
        : action === 'close'
          ? DoctorAvailability.unavailable
          : DoctorAvailability.active;
    await this.queue.setDoctorAvailability(doctorId, availability);
    this.realtime.emitDoctorStatusChanged(doctorId, { doctorId, availability });
    await this.broadcastProvider(doctorId);
    return { doctorId, availability };
  }

  async getTimeline(queueId: string): Promise<Array<Record<string, unknown>>> {
    const entry = await this.queue.findById(queueId);
    if (!entry) {
      throw new NotFoundException('queue_entry_not_found');
    }
    const events = await this.queue.listEvents(queueId);
    return events.map((event) => ({
      eventType: event.eventType,
      prevStatus: event.prevStatus,
      nextStatus: event.nextStatus,
      at: event.createdAt.toISOString(),
      sequence: Number(event.sequence),
    }));
  }

  async snapshotForDoctor(doctorId: string): Promise<ProviderSnapshot> {
    return this.buildProviderSnapshot(doctorId);
  }

  private async broadcastProvider(doctorId: string): Promise<void> {
    this.realtime.emitQueueUpdated(doctorId, await this.buildProviderSnapshot(doctorId));
  }

  private async buildProviderSnapshot(doctorId: string): Promise<ProviderSnapshot> {
    const doctor = await this.queue.findDoctor(doctorId);
    if (!doctor) {
      throw new NotFoundException('not_found');
    }
    const [serving, waitingCount] = await Promise.all([
      this.queue.nowServing(doctorId),
      this.queue.countWaiting(doctorId),
    ]);
    return {
      doctorId,
      currentToken: serving?.token ?? null,
      waitingCount,
      doctorStatus: doctor.availability,
      updatedAt: new Date().toISOString(),
    };
  }

  private async buildSnapshot(entry: QueueWithRelations | QueueWithDoctor): Promise<QueueSnapshot> {
    const serving = await this.queue.nowServing(entry.doctorId);
    const patientsAhead = await this.queue.countWaitingAhead(entry.doctorId, entry.sequence);
    const avg = entry.doctor.avgConsultSeconds ?? DEFAULT_CONSULT_SECONDS;
    const etaSeconds = patientsAhead * avg;
    return {
      queueId: entry.id,
      doctorId: entry.doctorId,
      yourToken: entry.token,
      currentToken: serving?.token ?? null,
      patientsAhead,
      position: patientsAhead + 1,
      etaSeconds,
      expectedCallAt: new Date(Date.now() + etaSeconds * 1000).toISOString(),
      doctorStatus: entry.doctor.availability,
      status: entry.status,
      arrivalState: entry.arrivalState,
      updatedAt: new Date().toISOString(),
    };
  }

  private async archive(entry: QueueWithRelations, finalStatus: QueueStatus): Promise<void> {
    const now = new Date();
    const waitSeconds = Math.round((now.getTime() - entry.joinedAt.getTime()) / 1000);
    await this.queue.createHistory({
      hospitalId: entry.hospitalId,
      queueId: entry.id,
      doctorId: entry.doctorId,
      patientId: entry.patientId,
      finalStatus,
      waitSeconds,
      joinedAt: entry.joinedAt,
      closedAt: now,
    });
  }

  private assertTransition(current: QueueStatus, next: QueueStatus): void {
    const allowed: Record<QueueStatus, QueueStatus[]> = {
      [QueueStatus.waiting]: [QueueStatus.ready, QueueStatus.called, QueueStatus.cancelled, QueueStatus.no_show],
      [QueueStatus.ready]: [QueueStatus.called, QueueStatus.cancelled, QueueStatus.no_show],
      [QueueStatus.called]: [QueueStatus.in_progress, QueueStatus.no_show, QueueStatus.cancelled],
      [QueueStatus.in_progress]: [QueueStatus.completed, QueueStatus.cancelled],
      [QueueStatus.completed]: [],
      [QueueStatus.no_show]: [],
      [QueueStatus.cancelled]: [],
    };
    if (!allowed[current].includes(next)) {
      throw new UnprocessableEntityException('invalid_state_transition');
    }
  }

  private isTerminal(status: QueueStatus): boolean {
    return (
      status === QueueStatus.completed ||
      status === QueueStatus.no_show ||
      status === QueueStatus.cancelled
    );
  }

  private eventTypeFor(status: QueueStatus): QueueEventType {
    switch (status) {
      case QueueStatus.ready:
        return QueueEventType.ready;
      case QueueStatus.called:
        return QueueEventType.called;
      case QueueStatus.in_progress:
        return QueueEventType.in_progress;
      case QueueStatus.completed:
        return QueueEventType.completed;
      case QueueStatus.no_show:
        return QueueEventType.no_show;
      default:
        return QueueEventType.cancelled;
    }
  }

  private toView(
    queueId: string,
    token: string,
    status: QueueStatus,
    arrivalState: ArrivalState,
    doctorId: string,
  ): QueueEntryView {
    return { queueId, token, status, arrivalState, doctorId };
  }
}
