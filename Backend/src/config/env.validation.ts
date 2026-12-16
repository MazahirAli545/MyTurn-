import { plainToInstance } from 'class-transformer';
import { IsIn, IsInt, IsOptional, IsString, validateSync } from 'class-validator';

// Environment validation foundation. Fails fast at startup on misconfiguration.
class EnvironmentVariables {
  @IsIn(['development', 'staging', 'production'])
  NODE_ENV!: string;

  @IsInt()
  PORT!: number;

  @IsString()
  API_PREFIX!: string;

  @IsString()
  DATABASE_URL!: string;

  @IsString()
  @IsOptional()
  SUPABASE_URL!: string;

  @IsString()
  @IsOptional()
  SUPABASE_PUBLISHABLE_KEY!: string;

  @IsString()
  @IsOptional()
  SUPABASE_SECRET_KEY!: string;

  @IsString()
  @IsOptional()
  SUPABASE_JWKS_URL!: string;

  @IsString()
  JWT_ACCESS_SECRET!: string;

  @IsString()
  JWT_REFRESH_SECRET!: string;
}

export function validateEnv(config: Record<string, unknown>): EnvironmentVariables {
  const validated = plainToInstance(EnvironmentVariables, config, {
    enableImplicitConversion: true,
  });
  const errors = validateSync(validated, { skipMissingProperties: false });
  if (errors.length > 0) {
    throw new Error(`Invalid environment configuration: ${errors.toString()}`);
  }
  return validated;
}
