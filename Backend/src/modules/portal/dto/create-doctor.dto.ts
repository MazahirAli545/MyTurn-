import { IsInt, IsOptional, IsString, IsUUID, Max, MaxLength, Min } from 'class-validator';

// hospitalId is derived from the manager's own scope, never supplied by the client.
export class CreatePortalDoctorDto {
  @IsUUID()
  departmentId!: string;

  @IsString()
  @MaxLength(120)
  displayName!: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  specialty?: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(86400)
  avgConsultSeconds?: number;
}
