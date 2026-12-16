import { IsEnum } from 'class-validator';
import { ArrivalState } from '@prisma/client';

export class ArrivalDto {
  @IsEnum(ArrivalState)
  arrivalState!: ArrivalState;
}
