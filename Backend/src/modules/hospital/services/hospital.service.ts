import { Injectable, NotFoundException } from '@nestjs/common';
import type { Hospital } from '@prisma/client';
import type { Paginated } from '../../../common/interfaces/paginated.interface';
import { HospitalRepository } from '../repositories/hospital.repository';
import type { ListHospitalsQueryDto } from '../dto/list-hospitals.query.dto';

@Injectable()
export class HospitalService {
  constructor(private readonly hospitals: HospitalRepository) {}

  async list(query: ListHospitalsQueryDto): Promise<Paginated<Hospital>> {
    const { items, total } = await this.hospitals.list({
      page: query.page,
      pageSize: query.pageSize,
      q: query.q,
      isOpen: query.isOpen,
    });
    return {
      items,
      meta: {
        page: query.page,
        pageSize: query.pageSize,
        totalCount: total,
        hasMore: query.page * query.pageSize < total,
      },
    };
  }

  async getById(id: string): Promise<Hospital> {
    const hospital = await this.hospitals.findById(id);
    if (!hospital) {
      throw new NotFoundException('not_found');
    }
    return hospital;
  }
}
