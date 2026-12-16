import { IsEmail, IsOptional, IsString, Matches, ValidateIf } from 'class-validator';

// Request a one-time code by phone or email. At least one is required.
export class RequestOtpDto {
  @ValidateIf((o: RequestOtpDto) => !o.email)
  @IsString()
  @Matches(/^\+[1-9]\d{6,14}$/, { message: 'phone must be E.164 format' })
  phone?: string;

  @ValidateIf((o: RequestOtpDto) => !o.phone)
  @IsOptional()
  @IsEmail()
  email?: string;
}
