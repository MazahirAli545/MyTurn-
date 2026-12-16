import { Injectable } from '@nestjs/common';
import type { Patient } from '@prisma/client';
import { PrismaService } from '../../../prisma/prisma.service';

@Injectable()
export class PatientRepository {
  constructor(private readonly prisma: PrismaService) {}

  findByUser(userId: string): Promise<Patient[]> {
    return this.prisma.patient.findMany({
      where: { userId, deletedAt: null },
      orderBy: { createdAt: 'desc' },
    });
  }

  findForUserAtHospital(userId: string, hospitalId: string): Promise<Patient | null> {
    return this.prisma.patient.findFirst({ where: { userId, hospitalId, deletedAt: null } });
  }
}
