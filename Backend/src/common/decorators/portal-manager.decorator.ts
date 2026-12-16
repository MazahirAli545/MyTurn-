import { applyDecorators, UseGuards } from '@nestjs/common';
import { Role } from '@prisma/client';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';
import { RolesGuard } from '../guards/roles.guard';
import { Roles } from './roles.decorator';

// Composes JWT + role guards to restrict a controller/handler to hospital
// managers operating their own scoped portal.
export function PortalManager() {
  return applyDecorators(UseGuards(JwtAuthGuard, RolesGuard), Roles(Role.hospital_manager));
}
