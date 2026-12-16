import { IsEmail, IsString, MaxLength, MinLength } from 'class-validator';

// Email + password sign-in for admin and hospital_manager accounts. Patient and
// staff sign in through the OTP flow instead.
export class PasswordLoginDto {
  @IsEmail()
  email!: string;

  @IsString()
  @MinLength(1)
  @MaxLength(200)
  password!: string;
}
