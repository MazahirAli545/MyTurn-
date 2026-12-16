import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import type { Appointment, Department, Doctor, Hospital } from '@prisma/client';
import type { Paginated, PaginationMeta } from '../../../common/interfaces/paginated.interface';
import type { AuthUser } from '../../../common/types/auth-user';
import { AuditService } from '../../../audit/audit.service';
import { PortalRepository } from '../repositories/portal.repository';
import type { UpdatePortalHospitalDto } from '../dto/update-hospital.dto';
import type { CreatePortalDepartmentDto } from '../dto/create-department.dto';
import type { CreatePortalDoctorDto } from '../dto/create-doctor.dto';
import type { UpdatePortalDoctorDto } from '../dto/update-doctor.dto';
import type { ListPortalAppointmentsQueryDto } from '../dto/list-appointments.query.dto';

function meta(page: number, pageSize: number, total: number): PaginationMeta {
  return { page, pageSize, totalCount: total, hasMore: page * pageSize < total };
}

// Own-scope projection returned by GET /portal/me.
export interface PortalMe {
  id: string;
  email: string | null;
  displayName: string | null;
  hospitalId: string;
  hospital: {
    id: string;
    name: string;
    location: string | null;
    timezone: string;
    isOpen: boolean;
  };
}

// Business logic for the hospital_manager portal. The manager's tenant is always
// their own User.hospitalId; it is never taken from request input. Every method
// resolves and validates that scope, and cross-tenant access is impossible.
@Injectable()
export class PortalService {
  constructor(
    private readonly repo: PortalRepository,
    private readonly audit: AuditService,
  ) {}

  // Resolve the caller's hospital scope, asserting it exists and is live. Throws
  // ForbiddenException when the manager has no hospital assigned.
  private async scope(user: AuthUser): Promise<Hospital> {
    if (!user.hospitalId) {
      throw new ForbiddenException('hospital_scope_missing');
    }
    const hospital = await this.repo.findHospital(user.hospitalId);
    if (!hospital) {
      throw new ForbiddenException('hospital_scope_missing');
    }
    return hospital;
  }

  async me(user: AuthUser): Promise<PortalMe> {
    const hospital = await this.scope(user);
    const account = await this.repo.findUser(user.userId);
    if (!account) {
      throw new NotFoundException('not_found');
    }
    return {
      id: account.id,
      email: account.email,
      displayName: account.displayName,
      hospitalId: hospital.id,
      hospital: {
        id: hospital.id,
        name: hospital.name,
        location: hospital.location,
        timezone: hospital.timezone,
        isOpen: hospital.isOpen,
      },
    };
  }

  async updateHospital(user: AuthUser, dto: UpdatePortalHospitalDto): Promise<Hospital> {
    const hospital = await this.scope(user);
    const updated = await this.repo.updateHospital(hospital.id, {
      name: dto.name,
      location: dto.location,
      timezone: dto.timezone,
      isOpen: dto.isOpen,
    });
    await this.record(user, 'portal.hospital.update', 'hospital', updated.id, updated.id);
    return updated;
  }

  // --- Departments ---
  async listDepartments(user: AuthUser): Promise<Department[]> {
    const hospital = await this.scope(user);
    return this.repo.listDepartments(hospital.id);
  }

  async createDepartment(user: AuthUser, dto: CreatePortalDepartmentDto): Promise<Department> {
    const hospital = await this.scope(user);
    const department = await this.repo.createDepartment(hospital.id, dto.name);
    await this.record(user, 'portal.department.create', 'department', department.id, hospital.id);
    return department;
  }

  // --- Doctors ---
  async listDoctors(user: AuthUser): Promise<Doctor[]> {
    const hospital = await this.scope(user);
    return this.repo.listDoctors(hospital.id);
  }

  async createDoctor(user: AuthUser, dto: CreatePortalDoctorDto): Promise<Doctor> {
    const hospital = await this.scope(user);
    // Department must belong to the same hospital, else this is a cross-tenant ref.
    const department = await this.repo.findDepartment(hospital.id, dto.departmentId);
    if (!department) {
      throw new NotFoundException('department_not_found');
    }
    const doctor = await this.repo.createDoctor({
      hospitalId: hospital.id,
      departmentId: dto.departmentId,
      displayName: dto.displayName,
      specialty: dto.specialty,
      avgConsultSeconds: dto.avgConsultSeconds,
    });
    await this.record(user, 'portal.doctor.create', 'doctor', doctor.id, hospital.id);
    return doctor;
  }

  async updateDoctor(user: AuthUser, id: string, dto: UpdatePortalDoctorDto): Promise<Doctor> {
    const hospital = await this.scope(user);
    // Ownership: the doctor must belong to the manager's hospital.
    const existing = await this.repo.findDoctor(hospital.id, id);
    if (!existing) {
      throw new NotFoundException('not_found');
    }
    // A moved department must also stay within the same hospital.
    if (dto.departmentId) {
      const department = await this.repo.findDepartment(hospital.id, dto.departmentId);
      if (!department) {
        throw new NotFoundException('department_not_found');
      }
    }
    const doctor = await this.repo.updateDoctor(id, {
      displayName: dto.displayName,
      specialty: dto.specialty,
      availability: dto.availability,
      avgConsultSeconds: dto.avgConsultSeconds,
      ...(dto.departmentId ? { department: { connect: { id: dto.departmentId } } } : {}),
    });
    await this.record(user, 'portal.doctor.update', 'doctor', doctor.id, hospital.id);
    return doctor;
  }

  // --- Appointments ---
  async listAppointments(
    user: AuthUser,
    query: ListPortalAppointmentsQueryDto,
  ): Promise<Paginated<Appointment>> {
    const hospital = await this.scope(user);
    const { items, total } = await this.repo.listAppointments(
      hospital.id,
      query.page,
      query.pageSize,
      query.status,
    );
    return { items, meta: meta(query.page, query.pageSize, total) };
  }

  private record(
    actor: AuthUser,
    action: string,
    entityType: string,
    entityId: string,
    hospitalId: string | null,
  ): Promise<void> {
    return this.audit.record({
      action,
      actorUserId: actor.userId,
      actorRole: actor.role,
      hospitalId,
      entityType,
      entityId,
    });
  }
}
