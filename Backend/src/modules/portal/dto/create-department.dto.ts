import { IsString, MaxLength } from 'class-validator';

export class CreatePortalDepartmentDto {
  @IsString()
  @MaxLength(120)
  name!: string;
}
