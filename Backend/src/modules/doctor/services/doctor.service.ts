import { Injectable, NotFoundException } from '@nestjs/common';
import type { Doctor, DoctorAvailability } from '@prisma/client';
import type { Paginated } from '../../../common/interfaces/paginated.interface';
import { DoctorRepository } from '../repositories/doctor.repository';
import type { ListDoctorsQueryDto } from '../dto/list-doctors.query.dto';

@Injectable()
export class DoctorService {
  constructor(private readonly doctors: DoctorRepository) {}

  async listByHospital(hospitalId: string, query: ListDoctorsQueryDto): Promise<Paginated<Doctor>> {
    const { items, total } = await this.doctors.listByHospital(hospitalId, query);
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

  async getById(id: string): Promise<Doctor> {
    const doctor = await this.doctors.findById(id);
    if (!doctor) {
      throw new NotFoundException('not_found');
    }
    return doctor;
  }

  async getStatus(id: string): Promise<{ doctorId: string; availability: DoctorAvailability }> {
    const doctor = await this.getById(id);
    return { doctorId: doctor.id, availability: doctor.availability };
  }
}
