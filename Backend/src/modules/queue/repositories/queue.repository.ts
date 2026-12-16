import { Injectable } from '@nestjs/common';
import { Prisma, QueueStatus, type Doctor, type Patient, type Queue, type QueueEvent } from '@prisma/client';
import { PrismaService } from '../../../prisma/prisma.service';

export const ACTIVE_STATUSES: QueueStatus[] = [
  QueueStatus.waiting,
  QueueStatus.ready,
  QueueStatus.called,
  QueueStatus.in_progress,
];

export const WAITING_STATUSES: QueueStatus[] = [QueueStatus.waiting, QueueStatus.ready];

export type QueueWithDoctor = Queue & { doctor: Doctor };
export type QueueWithRelations = Queue & { doctor: Doctor; patient: Patient };

@Injectable()
export class QueueRepository {
  constructor(private readonly prisma: PrismaService) {}

  async nextQueueSequence(doctorId: string): Promise<bigint> {
    const agg = await this.prisma.queue.aggregate({
      where: { doctorId },
      _max: { sequence: true },
    });
    return (agg._max.sequence ?? 0n) + 1n;
  }

  async nextEventSequence(queueId: string): Promise<bigint> {
    const agg = await this.prisma.queueEvent.aggregate({
      where: { queueId },
      _max: { sequence: true },
    });
    return (agg._max.sequence ?? 0n) + 1n;
  }

  create(data: Prisma.QueueUncheckedCreateInput): Promise<Queue> {
    return this.prisma.queue.create({ data });
  }

  createEvent(data: Prisma.QueueEventUncheckedCreateInput): Promise<QueueEvent> {
    return this.prisma.queueEvent.create({ data });
  }

  findActiveByUser(userId: string): Promise<QueueWithRelations | null> {
    return this.prisma.queue.findFirst({
      where: { patient: { userId }, status: { in: ACTIVE_STATUSES } },
      orderBy: { joinedAt: 'desc' },
      include: { doctor: true, patient: true },
    });
  }

  findById(id: string): Promise<QueueWithRelations | null> {
    return this.prisma.queue.findFirst({
      where: { id },
      include: { doctor: true, patient: true },
    });
  }

  nowServing(doctorId: string): Promise<Queue | null> {
    return this.prisma.queue.findFirst({
      where: { doctorId, status: { in: [QueueStatus.called, QueueStatus.in_progress] } },
      orderBy: { calledAt: 'desc' },
    });
  }

  countWaitingAhead(doctorId: string, sequence: bigint): Promise<number> {
    return this.prisma.queue.count({
      where: { doctorId, status: { in: WAITING_STATUSES }, sequence: { lt: sequence } },
    });
  }

  countWaiting(doctorId: string): Promise<number> {
    return this.prisma.queue.count({
      where: { doctorId, status: { in: WAITING_STATUSES } },
    });
  }

  findNextWaiting(doctorId: string): Promise<QueueWithRelations | null> {
    return this.prisma.queue.findFirst({
      where: { doctorId, status: { in: WAITING_STATUSES } },
      orderBy: { sequence: 'asc' },
      include: { doctor: true, patient: true },
    });
  }

  updateEntry(id: string, data: Prisma.QueueUpdateInput): Promise<Queue> {
    return this.prisma.queue.update({ where: { id }, data });
  }

  listEvents(queueId: string): Promise<QueueEvent[]> {
    return this.prisma.queueEvent.findMany({ where: { queueId }, orderBy: { sequence: 'asc' } });
  }

  createHistory(data: Prisma.QueueHistoryUncheckedCreateInput): Promise<void> {
    return this.prisma.queueHistory.create({ data }).then(() => undefined);
  }

  setDoctorAvailability(doctorId: string, availability: Doctor['availability']): Promise<Doctor> {
    return this.prisma.doctor.update({ where: { id: doctorId }, data: { availability } });
  }

  findDoctor(doctorId: string): Promise<Doctor | null> {
    return this.prisma.doctor.findFirst({ where: { id: doctorId, deletedAt: null } });
  }
}
