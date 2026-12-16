import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import type {
  Appointment,
  AuditLog,
  Department,
  Doctor,
  Hospital,
  Notification,
  Patient,
  Role,
  User,
} from '@prisma/client';
import type { Paginated, PaginationMeta } from '../../../common/interfaces/paginated.interface';
import type { AuthUser } from '../../../common/types/auth-user';
import { AuditService } from '../../../audit/audit.service';
import { PasswordService } from '../../auth/services/password.service';
import { AdminRepository } from '../repositories/admin.repository';
import type { CreateHospitalDto } from '../dto/create-hospital.dto';
import type { CreateManagerDto } from '../dto/create-manager.dto';
import type { UpdateHospitalDto } from '../dto/update-hospital.dto';
import type { CreateDepartmentDto } from '../dto/create-department.dto';
import type { CreateDoctorDto } from '../dto/create-doctor.dto';
import type { UpdateDoctorDto } from '../dto/update-doctor.dto';
import type { SetRoleDto } from '../dto/set-role.dto';
import type { AdminListQueryDto } from '../dto/admin-list.query.dto';

function meta(page: number, pageSize: number, total: number): PaginationMeta {
  return { page, pageSize, totalCount: total, hasMore: page * pageSize < total };
}

// Public projection of a manager account. Never exposes passwordHash.
export interface PublicManager {
  id: string;
  role: Role;
  email: string | null;
  displayName: string | null;
  hospitalId: string | null;
  mustChangePassword: boolean;
}

@Injectable()
export class AdminService {
  constructor(
    private readonly repo: AdminRepository,
    private readonly audit: AuditService,
    private readonly passwords: PasswordService,
  ) {}

  // --- Hospitals ---
  async listHospitals(query: AdminListQueryDto): Promise<Paginated<Hospital>> {
    const { items, total } = await this.repo.listHospitals(query.page, query.pageSize, query.q);
    return { items, meta: meta(query.page, query.pageSize, total) };
  }

  async createHospital(actor: AuthUser, dto: CreateHospitalDto): Promise<Hospital> {
    const hospital = await this.repo.createHospital({
      name: dto.name,
      location: dto.location,
      timezone: dto.timezone,
      isOpen: dto.isOpen ?? true,
    });
    await this.record(actor, 'hospital.create', 'hospital', hospital.id, hospital.id);
    return hospital;
  }

  async updateHospital(actor: AuthUser, id: string, dto: UpdateHospitalDto): Promise<Hospital> {
    const hospital = await this.repo.updateHospital(id, {
      name: dto.name,
      location: dto.location,
      timezone: dto.timezone,
      isOpen: dto.isOpen,
    });
    await this.record(actor, 'hospital.update', 'hospital', hospital.id, hospital.id);
    return hospital;
  }

  // --- Hospital managers ---
  // Provision (create or update) a hospital_manager credential for a hospital.
  // Password is hashed via the shared PasswordService; the response never
  // includes the stored hash.
  async upsertHospitalManager(
    actor: AuthUser,
    hospitalId: string,
    dto: CreateManagerDto,
  ): Promise<PublicManager> {
    const hospital = await this.repo.findHospital(hospitalId);
    if (!hospital) {
      throw new NotFoundException('not_found');
    }
    const existing = await this.repo.findUserByEmail(dto.email);
    if (
      existing &&
      (existing.deletedAt !== null ||
        existing.role !== 'hospital_manager' ||
        (existing.hospitalId !== null && existing.hospitalId !== hospitalId))
    ) {
      throw new ConflictException('manager_email_unavailable');
    }
    const passwordHash = await this.passwords.hash(dto.temporaryPassword);
    const user = await this.repo.upsertManager({
      email: dto.email,
      displayName: dto.displayName,
      hospitalId,
      passwordHash,
    });
    await this.record(actor, 'hospital_manager.upsert', 'user', user.id, hospitalId);
    return {
      id: user.id,
      role: user.role,
      email: user.email,
      displayName: user.displayName,
      hospitalId: user.hospitalId,
      mustChangePassword: user.mustChangePassword,
    };
  }

  // --- Departments ---
  listDepartments(hospitalId: string): Promise<Department[]> {
    return this.repo.listDepartments(hospitalId);
  }

  async createDepartment(actor: AuthUser, hospitalId: string, dto: CreateDepartmentDto): Promise<Department> {
    const department = await this.repo.createDepartment(hospitalId, dto.name);
    await this.record(actor, 'department.create', 'department', department.id, hospitalId);
    return department;
  }

  async updateDepartment(actor: AuthUser, id: string, dto: CreateDepartmentDto): Promise<Department> {
    const department = await this.repo.updateDepartment(id, dto.name);
    await this.record(actor, 'department.update', 'department', department.id, department.hospitalId);
    return department;
  }

  // --- Doctors ---
  async listDoctors(query: AdminListQueryDto): Promise<Paginated<Doctor>> {
    const { items, total } = await this.repo.listDoctors(query.page, query.pageSize, query.hospitalId);
    return { items, meta: meta(query.page, query.pageSize, total) };
  }

  async createDoctor(actor: AuthUser, dto: CreateDoctorDto): Promise<Doctor> {
    const doctor = await this.repo.createDoctor({
      hospitalId: dto.hospitalId,
      departmentId: dto.departmentId,
      displayName: dto.displayName,
      specialty: dto.specialty,
      avgConsultSeconds: dto.avgConsultSeconds,
    });
    await this.record(actor, 'doctor.create', 'doctor', doctor.id, doctor.hospitalId);
    return doctor;
  }

  async updateDoctor(actor: AuthUser, id: string, dto: UpdateDoctorDto): Promise<Doctor> {
    const doctor = await this.repo.updateDoctor(id, {
      displayName: dto.displayName,
      specialty: dto.specialty,
      availability: dto.availability,
      avgConsultSeconds: dto.avgConsultSeconds,
      ...(dto.departmentId ? { department: { connect: { id: dto.departmentId } } } : {}),
    });
    await this.record(actor, 'doctor.update', 'doctor', doctor.id, doctor.hospitalId);
    return doctor;
  }

  // --- Records ---
  async listPatients(query: AdminListQueryDto): Promise<Paginated<Patient>> {
    const { items, total } = await this.repo.listPatients(query.page, query.pageSize);
    return { items, meta: meta(query.page, query.pageSize, total) };
  }

  async listAppointments(query: AdminListQueryDto): Promise<Paginated<Appointment>> {
    const { items, total } = await this.repo.listAppointments(
      query.page,
      query.pageSize,
      query.hospitalId,
      query.status,
    );
    return { items, meta: meta(query.page, query.pageSize, total) };
  }

  async listNotifications(query: AdminListQueryDto): Promise<Paginated<Notification>> {
    const { items, total } = await this.repo.listNotifications(query.page, query.pageSize);
    return { items, meta: meta(query.page, query.pageSize, total) };
  }

  // --- Users / roles ---
  async listUsers(query: AdminListQueryDto): Promise<Paginated<User>> {
    const { items, total } = await this.repo.listUsers(query.page, query.pageSize);
    return { items, meta: meta(query.page, query.pageSize, total) };
  }

  async setUserRole(actor: AuthUser, id: string, dto: SetRoleDto): Promise<User> {
    const target = await this.repo.findUser(id);
    if (!target) {
      throw new NotFoundException('not_found');
    }
    const user = await this.repo.updateUserRole(id, dto.role as Role);
    await this.record(actor, 'user.role_change', 'user', user.id, null);
    return user;
  }

  // Role capability reference (RBAC is role-based; no granular permission table).
  listRoles(): Array<{ role: string; capabilities: string[] }> {
    return [
      { role: 'admin', capabilities: ['manage_all', 'view_analytics', 'view_audit', 'assign_roles'] },
      {
        role: 'hospital_manager',
        capabilities: ['manage_hospital', 'view_analytics', 'operate_own_queue'],
      },
      { role: 'staff', capabilities: ['operate_own_queue', 'call_next', 'update_entry'] },
      { role: 'caregiver', capabilities: ['assist_linked_patient'] },
      { role: 'patient', capabilities: ['manage_own_queue', 'book_appointment'] },
    ];
  }

  async listAudit(query: AdminListQueryDto): Promise<Paginated<AuditLog>> {
    const { items, total } = await this.audit.list({ page: query.page, pageSize: query.pageSize });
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
