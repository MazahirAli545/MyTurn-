import {
  ArgumentsHost,
  Catch,
  HttpException,
  HttpStatus,
  Logger,
  type ExceptionFilter,
} from '@nestjs/common';
import type { FastifyReply } from 'fastify';

const STATUS_CODE: Record<number, string> = {
  400: 'bad_request',
  401: 'unauthorized',
  403: 'forbidden',
  404: 'not_found',
  409: 'conflict',
  422: 'validation_failed',
  429: 'rate_limited',
  500: 'internal_error',
  503: 'service_unavailable',
};

// Central exception filter. Emits the standard error envelope (Phase 8):
// { error: { code, message, details? } }. Never leaks internal details.
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const reply = host.switchToHttp().getResponse<FastifyReply>();
    const isHttp = exception instanceof HttpException;
    const status = isHttp ? (exception as HttpException).getStatus() : HttpStatus.INTERNAL_SERVER_ERROR;

    let code = STATUS_CODE[status] ?? 'internal_error';
    const message = 'The request could not be completed.';
    let details: string[] | undefined;

    if (isHttp) {
      const response = (exception as HttpException).getResponse();
      if (typeof response === 'string') {
        code = response;
      } else if (typeof response === 'object' && response !== null) {
        const body = response as { message?: string | string[]; error?: string };
        if (Array.isArray(body.message)) {
          details = body.message;
          code = STATUS_CODE[status] ?? code;
        } else if (typeof body.message === 'string' && !body.message.includes(' ')) {
          // A single-token message is treated as a stable error code.
          code = body.message;
        }
      }
    }

    if (status >= 500) {
      this.logger.error(exception instanceof Error ? exception.stack : String(exception));
    }

    void reply.status(status).send({ error: { code, message, ...(details ? { details } : {}) } });
  }
}
