import { IsEnum, IsInt, IsOptional, IsString, IsUUID, Max, MaxLength, Min } from 'class-validator';
import { DoctorAvailability } from '@prisma/client';

export class UpdatePortalDoctorDto {
  @IsOptional()
  @IsUUID()
  departmentId?: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  displayName?: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  specialty?: string;

  @IsOptional()
  @IsEnum(DoctorAvailability)
  availability?: DoctorAvailability;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(86400)
  avgConsultSeconds?: number;
}
