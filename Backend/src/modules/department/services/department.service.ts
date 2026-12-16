import { Injectable } from '@nestjs/common';
import type { Department } from '@prisma/client';
import { DepartmentRepository } from '../repositories/department.repository';

@Injectable()
export class DepartmentService {
  constructor(private readonly departments: DepartmentRepository) {}

  listByHospital(hospitalId: string): Promise<Department[]> {
    return this.departments.listByHospital(hospitalId);
  }
}
