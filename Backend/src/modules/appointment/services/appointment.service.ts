import { ConflictException, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import {
  AppointmentStatus,
  AppointmentType,
  DoctorAvailability,
  Prisma,
  QueueStatus,
  type Appointment,
  type Queue,
} from '@prisma/client';
import type { Paginated } from '../../../common/interfaces/paginated.interface';
import type { AuthUser } from '../../../common/types/auth-user';
import { QueueService, type QueueEntryView } from '../../queue/services/queue.service';
import { AppointmentRepository } from '../repositories/appointment.repository';
import type { CreateAppointmentDto } from '../dto/create-appointment.dto';
import type { ListAppointmentsQueryDto } from '../dto/list-appointments.query.dto';

export interface AppointmentView {
  id: string;
  hospitalId: string;
  doctorId: string;
  type: AppointmentType;
  status: AppointmentStatus;
  scheduledAt: string | null;
  createdAt: string;
}

const ACTIVE_QUEUE: QueueStatus[] = [
  QueueStatus.waiting,
  QueueStatus.ready,
  QueueStatus.called,
  QueueStatus.in_progress,
];

@Injectable()
export class AppointmentService {
  constructor(
    private readonly repo: AppointmentRepository,
    private readonly queue: QueueService,
  ) {}

  async create(
    userId: string,
    dto: CreateAppointmentDto,
  ): Promise<{ appointment: AppointmentView; queue: QueueEntryView }> {
    if (dto.idempotencyKey) {
      const existing = await this.repo.findByIdempotencyKeyForUser(dto.idempotencyKey, userId);
      if (existing) {
        const queue = await this.repo.findQueueByAppointment(existing.id);
        return { appointment: this.view(existing), queue: this.queueView(queue) };
      }
    }

    const user = await this.repo.findUser(userId);
    if (!user) {
      throw new UnauthorizedException('token_invalid');
    }

    // The doctor must exist, belong to the target clinic, and be available
    // before any appointment or queue entry is created.
    const doctor = await this.repo.findDoctor(dto.doctorId);
    if (!doctor || doctor.hospitalId !== dto.hospitalId) {
      throw new NotFoundException('doctor_not_found');
    }
    if (doctor.availability === DoctorAvailability.unavailable) {
      throw new ConflictException('doctor_unavailable');
    }

    const patient = await this.repo.ensurePatient(userId, dto.hospitalId, user.displayName, user.phone);
    const status = dto.type === AppointmentType.walk_in ? AppointmentStatus.today : AppointmentStatus.booked;
    let appointment: Appointment;
    try {
      appointment = await this.repo.create({
        hospitalId: dto.hospitalId,
        patientId: patient.id,
        doctorId: dto.doctorId,
        type: dto.type,
        status,
        scheduledAt: dto.scheduledAt ? new Date(dto.scheduledAt) : null,
        idempotencyKey: dto.idempotencyKey,
      });
    } catch (error) {
      // The idempotency key is globally unique; a collision here means another
      // user already holds it. Never return that user's appointment.
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new ConflictException('conflict');
      }
      throw error;
    }

    const queue = await this.queue.createEntryForAppointment(appointment);
    return { appointment: this.view(appointment), queue };
  }

  async list(userId: string, query: ListAppointmentsQueryDto): Promise<Paginated<AppointmentView>> {
    const { items, total } = await this.repo.listByUser(userId, {
      page: query.page,
      pageSize: query.pageSize,
      status: query.status,
    });
    return {
      items: items.map((appointment) => this.view(appointment)),
      meta: {
        page: query.page,
        pageSize: query.pageSize,
        totalCount: total,
        hasMore: query.page * query.pageSize < total,
      },
    };
  }

  async cancel(user: AuthUser, appointmentId: string): Promise<AppointmentView> {
    const appointment = await this.repo.findByIdForUser(appointmentId, user.userId);
    if (!appointment) {
      throw new NotFoundException('appointment_not_found');
    }
    if (appointment.status === AppointmentStatus.cancelled) {
      throw new ConflictException('appointment_not_cancellable');
    }
    const updated = await this.repo.update(appointmentId, { status: AppointmentStatus.cancelled });
    const queue = await this.repo.findQueueByAppointment(appointmentId);
    if (queue && ACTIVE_QUEUE.includes(queue.status)) {
      await this.queue.updateEntry(queue.id, QueueStatus.cancelled, user);
    }
    return this.view(updated);
  }

  private view(appointment: Appointment): AppointmentView {
    return {
      id: appointment.id,
      hospitalId: appointment.hospitalId,
      doctorId: appointment.doctorId,
      type: appointment.type,
      status: appointment.status,
      scheduledAt: appointment.scheduledAt ? appointment.scheduledAt.toISOString() : null,
      createdAt: appointment.createdAt.toISOString(),
    };
  }

  private queueView(queue: Queue | null): QueueEntryView {
    if (!queue) {
      throw new NotFoundException('queue_entry_not_found');
    }
    return {
      queueId: queue.id,
      token: queue.token,
      status: queue.status,
      arrivalState: queue.arrivalState,
      doctorId: queue.doctorId,
    };
  }
}
