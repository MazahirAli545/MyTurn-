import { Injectable, type NestMiddleware } from '@nestjs/common';
import type { IncomingMessage, ServerResponse } from 'http';

// Attaches a correlation id to each request for tracing (no PII).
// Uses raw Node types so it is platform-neutral (Fastify middie compatible).
@Injectable()
export class RequestIdMiddleware implements NestMiddleware {
  use(req: IncomingMessage, res: ServerResponse, next: () => void): void {
    const header = req.headers['x-request-id'];
    const requestId = typeof header === 'string' && header.length > 0 ? header : `req_${Date.now()}`;
    res.setHeader('x-request-id', requestId);
    next();
  }
}
