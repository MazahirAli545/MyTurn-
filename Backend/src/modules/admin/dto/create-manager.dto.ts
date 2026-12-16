import { IsEmail, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

// Admin-provisioned hospital manager credential. Email identifies the account
// (create-or-update), and the temporary password is hashed server-side; the
// account is flagged mustChangePassword so the manager rotates it on first login.
export class CreateManagerDto {
  @IsEmail()
  @MaxLength(255)
  email!: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  displayName?: string;

  @IsString()
  @MinLength(8, { message: 'temporaryPassword must be at least 8 characters' })
  @MaxLength(200)
  temporaryPassword!: string;
}
