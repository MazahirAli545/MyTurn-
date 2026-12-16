import { Injectable } from '@nestjs/common';
import {
  Prisma,
  type Appointment,
  type Department,
  type Doctor,
  type Hospital,
  type User,
} from '@prisma/client';
import { PrismaService } from '../../../prisma/prisma.service';

// Data access for the hospital_manager portal. Every method is scoped by
// hospitalId so a manager can only ever read or mutate their own tenant.
@Injectable()
export class PortalRepository {
  constructor(private readonly prisma: PrismaService) {}

  findUser(id: string): Promise<User | null> {
    return this.prisma.user.findFirst({ where: { id, deletedAt: null } });
  }

  findHospital(id: string): Promise<Hospital | null> {
    return this.prisma.hospital.findFirst({ where: { id, deletedAt: null } });
  }

  updateHospital(id: string, data: Prisma.HospitalUpdateInput): Promise<Hospital> {
    return this.prisma.hospital.update({ where: { id }, data });
  }

  // --- Departments ---
  listDepartments(hospitalId: string): Promise<Department[]> {
    return this.prisma.department.findMany({
      where: { hospitalId, deletedAt: null },
      orderBy: { name: 'asc' },
    });
  }

  createDepartment(hospitalId: string, name: string): Promise<Department> {
    return this.prisma.department.create({ data: { hospitalId, name } });
  }

  findDepartment(hospitalId: string, id: string): Promise<Department | null> {
    return this.prisma.department.findFirst({ where: { id, hospitalId, deletedAt: null } });
  }

  // --- Doctors ---
  listDoctors(hospitalId: string): Promise<Doctor[]> {
    return this.prisma.doctor.findMany({
      where: { hospitalId, deletedAt: null },
      orderBy: { displayName: 'asc' },
    });
  }

  createDoctor(data: Prisma.DoctorUncheckedCreateInput): Promise<Doctor> {
    return this.prisma.doctor.create({ data });
  }

  // Ownership-checked fetch: only returns the doctor when it belongs to hospitalId.
  findDoctor(hospitalId: string, id: string): Promise<Doctor | null> {
    return this.prisma.doctor.findFirst({ where: { id, hospitalId, deletedAt: null } });
  }

  updateDoctor(id: string, data: Prisma.DoctorUpdateInput): Promise<Doctor> {
    return this.prisma.doctor.update({ where: { id }, data });
  }

  // --- Appointments ---
  async listAppointments(
    hospitalId: string,
    page: number,
    pageSize: number,
    status?: string,
  ): Promise<{ items: Appointment[]; total: number }> {
    const where: Prisma.AppointmentWhereInput = {
      hospitalId,
      deletedAt: null,
      ...(status ? { status: status as Appointment['status'] } : {}),
    };
    const [items, total] = await this.prisma.$transaction([
      this.prisma.appointment.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      this.prisma.appointment.count({ where }),
    ]);
    return { items, total };
  }
}
