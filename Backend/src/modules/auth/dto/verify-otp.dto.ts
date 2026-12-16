import { IsEmail, IsString, Length, Matches, ValidateIf } from 'class-validator';

export class VerifyOtpDto {
  @ValidateIf((o: VerifyOtpDto) => !o.email)
  @IsString()
  @Matches(/^\+[1-9]\d{6,14}$/, { message: 'phone must be E.164 format' })
  phone?: string;

  @ValidateIf((o: VerifyOtpDto) => !o.phone)
  @IsEmail()
  email?: string;

  @IsString()
  @Length(6, 6, { message: 'code must be 6 digits' })
  code!: string;
}
