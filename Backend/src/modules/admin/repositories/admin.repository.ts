import { Injectable } from '@nestjs/common';
import {
  Prisma,
  QueueStatus,
  type Appointment,
  type ArrivalState,
  type Department,
  type Doctor,
  type Hospital,
  type Notification,
  type Patient,
  type Role,
  type User,
} from '@prisma/client';
import { PrismaService } from '../../../prisma/prisma.service';

const WAITING: QueueStatus[] = [QueueStatus.waiting, QueueStatus.ready];
const ACTIVE: QueueStatus[] = [
  QueueStatus.waiting,
  QueueStatus.ready,
  QueueStatus.called,
  QueueStatus.in_progress,
];

export interface QueueOverviewRow {
  doctorId: string;
  displayName: string;
  availability: Doctor['availability'];
  waitingCount: number;
  currentToken: string | null;
}

export interface DashboardCounts {
  hospitals: number;
  doctors: number;
  patients: number;
  appointmentsToday: number;
  activeQueues: number;
  waiting: number;
}

export interface QueueEntryRow {
  queueId: string;
  token: string;
  status: QueueStatus;
  arrivalState: ArrivalState;
  doctorId: string;
  doctorName: string;
  patientName: string | null;
  patientPhone: string | null;
}

@Injectable()
export class AdminRepository {
  constructor(private readonly prisma: PrismaService) {}

  // --- Hospitals ---
  async listHospitals(page: number, pageSize: number, q?: string): Promise<{ items: Hospital[]; total: number }> {
    const where: Prisma.HospitalWhereInput = {
      deletedAt: null,
      ...(q ? { name: { contains: q, mode: 'insensitive' } } : {}),
    };
    const [items, total] = await this.prisma.$transaction([
      this.prisma.hospital.findMany({ where, orderBy: { name: 'asc' }, skip: (page - 1) * pageSize, take: pageSize }),
      this.prisma.hospital.count({ where }),
    ]);
    return { items, total };
  }

  createHospital(data: Prisma.HospitalCreateInput): Promise<Hospital> {
    return this.prisma.hospital.create({ data });
  }

  updateHospital(id: string, data: Prisma.HospitalUpdateInput): Promise<Hospital> {
    return this.prisma.hospital.update({ where: { id }, data });
  }

  findHospital(id: string): Promise<Hospital | null> {
    return this.prisma.hospital.findFirst({ where: { id, deletedAt: null } });
  }

  // Create-or-update a hospital manager account keyed by unique email. Sets the
  // role, hospital assignment, and credential in one call; displayName is left
  // untouched on update when the caller omits it.
  upsertManager(data: {
    email: string;
    displayName?: string;
    hospitalId: string;
    passwordHash: string;
  }): Promise<User> {
    const shared = {
      role: 'hospital_manager' as Role,
      hospitalId: data.hospitalId,
      passwordHash: data.passwordHash,
      mustChangePassword: true,
      status: 'active' as User['status'],
    };
    return this.prisma.user.upsert({
      where: { email: data.email },
      create: { ...shared, email: data.email, displayName: data.displayName ?? null },
      update: { ...shared, ...(data.displayName !== undefined ? { displayName: data.displayName } : {}) },
    });
  }

  // --- Departments ---
  listDepartments(hospitalId: string): Promise<Department[]> {
    return this.prisma.department.findMany({ where: { hospitalId, deletedAt: null }, orderBy: { name: 'asc' } });
  }

  createDepartment(hospitalId: string, name: string): Promise<Department> {
    return this.prisma.department.create({ data: { hospitalId, name } });
  }

  updateDepartment(id: string, name: string): Promise<Department> {
    return this.prisma.department.update({ where: { id }, data: { name } });
  }

  // --- Doctors ---
  async listDoctors(
    page: number,
    pageSize: number,
    hospitalId?: string,
  ): Promise<{ items: Doctor[]; total: number }> {
    const where: Prisma.DoctorWhereInput = { deletedAt: null, ...(hospitalId ? { hospitalId } : {}) };
    const [items, total] = await this.prisma.$transaction([
      this.prisma.doctor.findMany({ where, orderBy: { displayName: 'asc' }, skip: (page - 1) * pageSize, take: pageSize }),
      this.prisma.doctor.count({ where }),
    ]);
    return { items, total };
  }

  createDoctor(data: Prisma.DoctorUncheckedCreateInput): Promise<Doctor> {
    return this.prisma.doctor.create({ data });
  }

  updateDoctor(id: string, data: Prisma.DoctorUpdateInput): Promise<Doctor> {
    return this.prisma.doctor.update({ where: { id }, data });
  }

  // --- Patients ---
  async listPatients(page: number, pageSize: number): Promise<{ items: Patient[]; total: number }> {
    const where: Prisma.PatientWhereInput = { deletedAt: null };
    const [items, total] = await this.prisma.$transaction([
      this.prisma.patient.findMany({ where, orderBy: { createdAt: 'desc' }, skip: (page - 1) * pageSize, take: pageSize }),
      this.prisma.patient.count({ where }),
    ]);
    return { items, total };
  }

  // --- Appointments ---
  async listAppointments(
    page: number,
    pageSize: number,
    hospitalId?: string,
    status?: string,
  ): Promise<{ items: Appointment[]; total: number }> {
    const where: Prisma.AppointmentWhereInput = {
      deletedAt: null,
      ...(hospitalId ? { hospitalId } : {}),
      ...(status ? { status: status as Appointment['status'] } : {}),
    };
    const [items, total] = await this.prisma.$transaction([
      this.prisma.appointment.findMany({ where, orderBy: { createdAt: 'desc' }, skip: (page - 1) * pageSize, take: pageSize }),
      this.prisma.appointment.count({ where }),
    ]);
    return { items, total };
  }

  // --- Notifications ---
  async listNotifications(page: number, pageSize: number): Promise<{ items: Notification[]; total: number }> {
    const [items, total] = await this.prisma.$transaction([
      this.prisma.notification.findMany({ orderBy: { createdAt: 'desc' }, skip: (page - 1) * pageSize, take: pageSize }),
      this.prisma.notification.count(),
    ]);
    return { items, total };
  }

  // --- Users / roles ---
  async listUsers(page: number, pageSize: number): Promise<{ items: User[]; total: number }> {
    const where: Prisma.UserWhereInput = { deletedAt: null };
    const [items, total] = await this.prisma.$transaction([
      this.prisma.user.findMany({ where, orderBy: { createdAt: 'desc' }, skip: (page - 1) * pageSize, take: pageSize }),
      this.prisma.user.count({ where }),
    ]);
    return { items, total };
  }

  findUser(id: string): Promise<User | null> {
    return this.prisma.user.findFirst({ where: { id, deletedAt: null } });
  }

  findUserByEmail(email: string): Promise<User | null> {
    return this.prisma.user.findUnique({ where: { email } });
  }

  updateUserRole(id: string, role: Role): Promise<User> {
    return this.prisma.user.update({ where: { id }, data: { role } });
  }

  // --- Analytics ---
  async counts(): Promise<DashboardCounts> {
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    const [hospitals, doctors, patients, appointmentsToday, activeQueues, waiting] = await this.prisma.$transaction([
      this.prisma.hospital.count({ where: { deletedAt: null } }),
      this.prisma.doctor.count({ where: { deletedAt: null } }),
      this.prisma.patient.count({ where: { deletedAt: null } }),
      this.prisma.appointment.count({ where: { createdAt: { gte: startOfDay } } }),
      this.prisma.queue.count({ where: { status: { in: ACTIVE } } }),
      this.prisma.queue.count({ where: { status: { in: WAITING } } }),
    ]);
    return { hospitals, doctors, patients, appointmentsToday, activeQueues, waiting };
  }

  // Per-provider live overview. N+1 by design; the admin doctor set is small.
  async queueOverview(): Promise<QueueOverviewRow[]> {
    const doctors = await this.prisma.doctor.findMany({ where: { deletedAt: null }, orderBy: { displayName: 'asc' } });
    const rows: QueueOverviewRow[] = [];
    for (const doctor of doctors) {
      const [waitingCount, serving] = await Promise.all([
        this.prisma.queue.count({ where: { doctorId: doctor.id, status: { in: WAITING } } }),
        this.prisma.queue.findFirst({
          where: { doctorId: doctor.id, status: { in: [QueueStatus.called, QueueStatus.in_progress] } },
          orderBy: { calledAt: 'desc' },
        }),
      ]);
      rows.push({
        doctorId: doctor.id,
        displayName: doctor.displayName,
        availability: doctor.availability,
        waitingCount,
        currentToken: serving?.token ?? null,
      });
    }
    return rows;
  }

  // Active queue entries across providers, with doctor + patient context, for
  // per-entry live control in the Admin Panel.
  async listActiveQueueEntries(): Promise<QueueEntryRow[]> {
    const entries = await this.prisma.queue.findMany({
      where: { status: { in: ACTIVE } },
      orderBy: [{ doctorId: 'asc' }, { sequence: 'asc' }],
      include: { doctor: true, patient: true },
    });
    return entries.map((entry) => ({
      queueId: entry.id,
      token: entry.token,
      status: entry.status,
      arrivalState: entry.arrivalState,
      doctorId: entry.doctorId,
      doctorName: entry.doctor.displayName,
      patientName: entry.patient.displayName,
      patientPhone: entry.patient.contactPhone,
    }));
  }
}
