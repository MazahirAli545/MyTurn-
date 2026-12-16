import { IsIn } from 'class-validator';

export class SetRoleDto {
  // 'system' is reserved and not assignable through the admin API.
  @IsIn(['patient', 'caregiver', 'staff', 'hospital_manager', 'admin'])
  role!: 'patient' | 'caregiver' | 'staff' | 'hospital_manager' | 'admin';
}
