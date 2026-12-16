import type { Role } from '@prisma/client';

// The authenticated principal attached to a request after the JWT guard runs.
export interface AuthUser {
  userId: string;
  role: Role;
  hospitalId: string | null;
}
