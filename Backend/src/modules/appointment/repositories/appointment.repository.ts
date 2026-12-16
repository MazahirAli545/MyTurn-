import { Injectable } from '@nestjs/common';
import {
  Prisma,
  type Appointment,
  type Doctor,
  type Patient,
  type Queue,
  type User,
} from '@prisma/client';
import { PrismaService } from '../../../prisma/prisma.service';

@Injectable()
export class AppointmentRepository {
  constructor(private readonly prisma: PrismaService) {}

  // Idempotency is scoped to the requesting user so a matching key can never
  // return another patient's appointment.
  findByIdempotencyKeyForUser(key: string, userId: string): Promise<Appointment | null> {
    return this.prisma.appointment.findFirst({
      where: { idempotencyKey: key, patient: { userId } },
    });
  }

  findDoctor(doctorId: string): Promise<Doctor | null> {
    return this.prisma.doctor.findFirst({ where: { id: doctorId, deletedAt: null } });
  }

  create(data: Prisma.AppointmentUncheckedCreateInput): Promise<Appointment> {
    return this.prisma.appointment.create({ data });
  }

  async listByUser(
    userId: string,
    args: { page: number; pageSize: number; status?: Appointment['status'] },
  ): Promise<{ items: Appointment[]; total: number }> {
    const where: Prisma.AppointmentWhereInput = {
      patient: { userId },
      deletedAt: null,
      ...(args.status ? { status: args.status } : {}),
    };
    const [items, total] = await this.prisma.$transaction([
      this.prisma.appointment.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (args.page - 1) * args.pageSize,
        take: args.pageSize,
      }),
      this.prisma.appointment.count({ where }),
    ]);
    return { items, total };
  }

  findByIdForUser(id: string, userId: string): Promise<Appointment | null> {
    return this.prisma.appointment.findFirst({ where: { id, patient: { userId } } });
  }

  update(id: string, data: Prisma.AppointmentUpdateInput): Promise<Appointment> {
    return this.prisma.appointment.update({ where: { id }, data });
  }

  findUser(userId: string): Promise<User | null> {
    return this.prisma.user.findFirst({ where: { id: userId, deletedAt: null } });
  }

  async ensurePatient(
    userId: string,
    hospitalId: string,
    displayName: string | null,
    contactPhone: string | null,
  ): Promise<Patient> {
    const existing = await this.prisma.patient.findFirst({
      where: { userId, hospitalId, deletedAt: null },
    });
    if (existing) {
      return existing;
    }
    return this.prisma.patient.create({ data: { userId, hospitalId, displayName, contactPhone } });
  }

  findQueueByAppointment(appointmentId: string): Promise<Queue | null> {
    return this.prisma.queue.findFirst({ where: { appointmentId } });
  }
}
