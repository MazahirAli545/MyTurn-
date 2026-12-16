import { randomBytes, scrypt, timingSafeEqual } from 'crypto';
import { promisify } from 'util';
import { Injectable } from '@nestjs/common';

const scryptAsync = promisify(scrypt);

// scrypt cost parameters (Node defaults: N=16384, r=8, p=1). Key length 64 bytes.
const KEY_LENGTH = 64;
const SALT_BYTES = 16;

// Password hashing built on the Node crypto scrypt primitive only (no external
// dependency). Stored format: "scrypt$<saltHex>$<hashHex>". Verification is
// constant-time via timingSafeEqual.
@Injectable()
export class PasswordService {
  async hash(password: string): Promise<string> {
    const salt = randomBytes(SALT_BYTES);
    const derived = (await scryptAsync(password, salt, KEY_LENGTH)) as Buffer;
    return `scrypt$${salt.toString('hex')}$${derived.toString('hex')}`;
  }

  async verify(password: string, stored: string): Promise<boolean> {
    const parts = stored.split('$');
    if (parts.length !== 3 || parts[0] !== 'scrypt') {
      return false;
    }
    const salt = Buffer.from(parts[1], 'hex');
    const expected = Buffer.from(parts[2], 'hex');
    if (salt.length === 0 || expected.length === 0) {
      return false;
    }
    const derived = (await scryptAsync(password, salt, expected.length)) as Buffer;
    return derived.length === expected.length && timingSafeEqual(derived, expected);
  }
}
