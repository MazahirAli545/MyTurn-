import { IsBoolean, IsOptional, IsString, MaxLength } from 'class-validator';

export class UpdateHospitalDto {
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
