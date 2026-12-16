import { Injectable } from '@nestjs/common';
import type { AuditLog, Role } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

export interface AuditRecordInput {
  action: string;
  actorUserId?: string | null;
  actorRole?: Role;
  hospitalId?: string | null;
  entityType?: string;
  entityId?: string;
}

// Append-only audit hooks. Admin mutations call record() to leave a governance
// trail in the existing AuditLog table (Phase 7).
@Injectable()
export class AuditService {
  constructor(private readonly prisma: PrismaService) {}

  async record(input: AuditRecordInput): Promise<void> {
    await this.prisma.auditLog.create({
      data: {
        action: input.action,
        actorUserId: input.actorUserId ?? null,
        actorRole: input.actorRole ?? 'admin',
        hospitalId: input.hospitalId ?? null,
        entityType: input.entityType,
        entityId: input.entityId,
      },
    });
  }

  async list(args: { page: number; pageSize: number }): Promise<{ items: AuditLog[]; total: number }> {
    const [items, total] = await this.prisma.$transaction([
      this.prisma.auditLog.findMany({
        orderBy: { createdAt: 'desc' },
        skip: (args.page - 1) * args.pageSize,
        take: args.pageSize,
      }),
      this.prisma.auditLog.count(),
    ]);
    return { items, total };
  }
}
