import { Injectable } from '@nestjs/common';
import type { Patient } from '@prisma/client';
import { PatientRepository } from '../repositories/patient.repository';

@Injectable()
export class PatientService {
  constructor(private readonly patients: PatientRepository) {}

  // Returns the current user's patient profiles. A profile is tenant-scoped and
  // created on first booking at a clinic, so a new user may have none yet.
  getMyProfiles(userId: string): Promise<Patient[]> {
    return this.patients.findByUser(userId);
  }
}
