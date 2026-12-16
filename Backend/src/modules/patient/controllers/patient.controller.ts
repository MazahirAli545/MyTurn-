import { Controller, Get, UseGuards } from '@nestjs/common';
import { PatientService } from '../services/patient.service';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import type { AuthUser } from '../../../common/types/auth-user';

@Controller('patients')
@UseGuards(JwtAuthGuard)
export class PatientController {
  constructor(private readonly patients: PatientService) {}

  @Get('me')
  getMe(@CurrentUser() user: AuthUser) {
    return this.patients.getMyProfiles(user.userId);
  }
}
