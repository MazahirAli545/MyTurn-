import { IsBoolean, IsOptional, IsString, MaxLength } from 'class-validator';

// Fields a hospital_manager may edit on their own hospital.
export class UpdatePortalHospitalDto {
  @IsOptional()
  @IsString()
  @MaxLength(160)
  name?: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  location?: string;

  @IsOptional()
  @IsString()
  @MaxLength(64)
  timezone?: string;

  @IsOptional()
  @IsBoolean()
  isOpen?: boolean;
}
