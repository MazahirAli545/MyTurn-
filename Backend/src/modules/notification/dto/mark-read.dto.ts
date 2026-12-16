import { ArrayNotEmpty, IsArray, IsBoolean, IsOptional, IsUUID, ValidateIf } from 'class-validator';

export class MarkReadDto {
  @ValidateIf((o: MarkReadDto) => !o.all)
  @IsArray()
  @ArrayNotEmpty()
  @IsUUID('all', { each: true })
  notificationIds?: string[];

  @IsOptional()
  @IsBoolean()
  all?: boolean;
}
