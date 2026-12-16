import { IsEnum, IsOptional, IsString, IsUUID, MaxLength } from 'class-validator';
import { DoctorAvailability } from '@prisma/client';
import { PaginationQueryDto } from '../../../common/dto/pagination.dto';

// Department is an approved filter within doctor selection (Phase 4/8), not a
// standalone screen.
export class ListDoctorsQueryDto extends PaginationQueryDto {
  @IsOptional()
  @IsUUID()
  departmentId?: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  q?: string;

  @IsOptional()
  @IsEnum(DoctorAvailability)
  availability?: DoctorAvailability;
}
