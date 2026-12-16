import { Injectable } from '@nestjs/common';
import type { Doctor, Prisma } from '@prisma/client';
import { PrismaService } from '../../../prisma/prisma.service';
import type { ListDoctorsQueryDto } from '../dto/list-doctors.query.dto';

@Injectable()
export class DoctorRepository {
  constructor(private readonly prisma: PrismaService) {}

  async listByHospital(
    hospitalId: string,
    query: ListDoctorsQueryDto,
  ): Promise<{ items: Doctor[]; total: number }> {
    const where: Prisma.DoctorWhereInput = {
      hospitalId,
      deletedAt: null,
      ...(query.departmentId ? { departmentId: query.departmentId } : {}),
      ...(query.availability ? { availability: query.availability } : {}),
      ...(query.q ? { displayName: { contains: query.q, mode: 'insensitive' } } : {}),
    };
    const [items, total] = await this.prisma.$transaction([
      this.prisma.doctor.findMany({
        where,
        orderBy: { displayName: 'asc' },
        skip: (query.page - 1) * query.pageSize,
        take: query.pageSize,
      }),
      this.prisma.doctor.count({ where }),
    ]);
    return { items, total };
  }

  findById(id: string): Promise<Doctor | null> {
    return this.prisma.doctor.findFirst({ where: { id, deletedAt: null } });
  }
}
