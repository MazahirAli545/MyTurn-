import { HttpStatus, ValidationPipe } from '@nestjs/common';

// Global validation pipe (Class Validator). Validation failures return 422
// with field-level details, per the Phase 8 error standards.
export const globalValidationPipe = new ValidationPipe({
  whitelist: true,
  forbidNonWhitelisted: true,
  transform: true,
  errorHttpStatusCode: HttpStatus.UNPROCESSABLE_ENTITY,
});
