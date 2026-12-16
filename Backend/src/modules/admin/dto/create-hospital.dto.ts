import { IsBoolean, IsOptional, IsString, MaxLength } from 'class-validator';

export class CreateHospitalDto {
  @IsString()
  @MaxLength(160)
  name!: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  location?: string;

  @IsString()
  @MaxLength(64)
  timezone!: string;

  @IsOptional()
  @IsBoolean()
  isOpen?: boolean;
}
