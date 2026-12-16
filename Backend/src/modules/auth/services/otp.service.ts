import { createHash, randomInt } from 'crypto';
import { Injectable } from '@nestjs/common';

interface OtpChallenge {
  codeHash: string;
  expiresAt: number;
  attempts: number;
}

const CODE_TTL_MS = 5 * 60 * 1000;
const MAX_ATTEMPTS = 5;

// Ephemeral OTP store. Per the Phase 6 architecture, OTP challenges are
// ephemeral (Redis in production); this in-memory implementation is the
// single-instance/development binding and adds no database entity.
@Injectable()
export class OtpService {
  private readonly challenges = new Map<string, OtpChallenge>();

  private hash(code: string): string {
    return createHash('sha256').update(code).digest('hex');
  }

  // Issues a 6-digit code, stores its hash, and returns the plain code so the
  // caller can deliver it (development: log only; production: provider).
  issue(identifier: string): string {
    const code = randomInt(0, 1_000_000).toString().padStart(6, '0');
    this.challenges.set(identifier, {
      codeHash: this.hash(code),
      expiresAt: Date.now() + CODE_TTL_MS,
      attempts: 0,
    });
    return code;
  }

  // Returns true when the code is valid; consumes the challenge on success.
  verify(identifier: string, code: string): boolean {
    const challenge = this.challenges.get(identifier);
    if (!challenge) {
      return false;
    }
    if (Date.now() > challenge.expiresAt || challenge.attempts >= MAX_ATTEMPTS) {
      this.challenges.delete(identifier);
      return false;
    }
    challenge.attempts += 1;
    if (challenge.codeHash !== this.hash(code)) {
      return false;
    }
    this.challenges.delete(identifier);
    return true;
  }
}
