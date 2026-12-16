import { IsIn } from 'class-validator';

export class QueueSessionDto {
  @IsIn(['open', 'pause', 'resume', 'close'])
  action!: 'open' | 'pause' | 'resume' | 'close';
}
