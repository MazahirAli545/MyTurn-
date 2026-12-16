import { IsOptional, IsString, MaxLength } from 'class-validator';
import { PaginationQueryDto } from '../../../common/dto/pagination.dto';

// Own-hospital appointment listing. hospitalId is always the manager's scope,
// so only pagination and an optional status filter are accepted.
export class ListPortalAppointmentsQueryDto extends PaginationQueryDto {
  @IsOptional()
  @IsString()
  @MaxLength(60)
  status?: string;
}
