import { Injectable } from '@nestjs/common';
import type { Hospital, Prisma } from '@prisma/client';
import { PrismaService } from '../../../prisma/prisma.service';

export interface ListHospitalsArgs {
  page: number;
  pageSize: number;
  q?: string;
  isOpen?: boolean;
}

@Injectable()
export class HospitalRepository {
  constructor(private readonly prisma: PrismaService) {}

  async list(args: ListHospitalsArgs): Promise<{ items: Hospital[]; total: number }> {
    const where: Prisma.HospitalWhereInput = {
      deletedAt: null,
      ...(args.isOpen !== undefined ? { isOpen: args.isOpen } : {}),
      ...(args.q ? { name: { contains: args.q, mode: 'insensitive' } } : {}),
    };
    const [items, total] = await this.prisma.$transaction([
      this.prisma.hospital.findMany({
        where,
        orderBy: { name: 'asc' },
        skip: (args.page - 1) * args.pageSize,
        take: args.pageSize,
      }),
      this.prisma.hospital.count({ where }),
    ]);
    return { items, total };
  }

  findById(id: string): Promise<Hospital | null> {
    return this.prisma.hospital.findFirst({ where: { id, deletedAt: null } });
  }
}
