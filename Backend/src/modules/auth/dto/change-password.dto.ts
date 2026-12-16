import { IsString, MaxLength, MinLength } from 'class-validator';

// Authenticated password change. Requires the current password and enforces a
// minimum length on the new one; the service rejects reusing the same password.
export class ChangePasswordDto {
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  currentPassword!: string;

  @IsString()
  @MinLength(8, { message: 'newPassword must be at least 8 characters' })
  @MaxLength(200)
  newPassword!: string;
}
