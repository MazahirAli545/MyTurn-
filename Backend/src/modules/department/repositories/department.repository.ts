import { Injectable } from '@nestjs/common';
import type { Department } from '@prisma/client';
import { PrismaService } from '../../../prisma/prisma.service';

@Injectable()
export class DepartmentRepository {
  constructor(private readonly prisma: PrismaService) {}

  listByHospital(hospitalId: string): Promise<Department[]> {
    return this.prisma.department.findMany({
      where: { hospitalId, deletedAt: null },
      orderBy: { name: 'asc' },
    });
  }
}
