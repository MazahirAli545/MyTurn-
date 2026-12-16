import { NestFactory } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { FastifyAdapter, type NestFastifyApplication } from '@nestjs/platform-fastify';
import { AppModule } from './app.module';
import { globalValidationPipe } from './common/pipes/validation.pipe';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';

// Serialize BigInt (Prisma sequence columns) as strings so JSON responses never
// throw. Business payloads convert sequences to numbers explicitly; this is a
// defensive backstop.
(BigInt.prototype as unknown as { toJSON: () => string }).toJSON = function toJSON(): string {
  return (this as unknown as bigint).toString();
};

// Application bootstrap on the Fastify platform. Applies the API prefix,
// validation, standardized response/error envelopes, and CORS.
async function bootstrap(): Promise<void> {
  const app = await NestFactory.create<NestFastifyApplication>(AppModule, new FastifyAdapter());
  const config = app.get(ConfigService);

  app.setGlobalPrefix(config.get<string>('apiPrefix') ?? 'v1');
  app.useGlobalPipes(globalValidationPipe);
  app.useGlobalInterceptors(new TransformInterceptor());
  app.useGlobalFilters(new AllExceptionsFilter());
  app.enableCors({ origin: config.get<string>('corsOrigin') ?? '*' });

  const port = config.get<number>('port') ?? 3000;
  await app.listen(port, '0.0.0.0');
}

void bootstrap();
