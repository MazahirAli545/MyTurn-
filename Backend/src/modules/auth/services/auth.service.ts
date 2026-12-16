import {
  BadRequestException,
  Injectable,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Role, User } from '@prisma/client';
import { PrismaService } from '../../../prisma/prisma.service';
import type { AuthUser } from '../../../common/types/auth-user';
import { OtpService } from './otp.service';
import { PasswordService } from './password.service';
import { TokenService } from './token.service';
import type { RequestOtpDto } from '../dto/request-otp.dto';
import type { VerifyOtpDto } from '../dto/verify-otp.dto';
import type { RefreshTokenDto } from '../dto/refresh-token.dto';
import type { LogoutDto } from '../dto/logout.dto';
import type { PasswordLoginDto } from '../dto/password-login.dto';
import type { ChangePasswordDto } from '../dto/change-password.dto';

export interface PublicUser {
  id: string;
  role: User['role'];
  phone: string | null;
  email: string | null;
  displayName: string | null;
}

// Roles permitted to sign in with a password. Patient/staff/caregiver use OTP.
const PASSWORD_LOGIN_ROLES: ReadonlyArray<Role> = ['admin', 'hospital_manager'];

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly otp: OtpService,
    private readonly passwords: PasswordService,
    private readonly tokens: TokenService,
    private readonly config: ConfigService,
  ) {}

  // Issues a one-time code. The code is never returned in the response; in
  // development it is logged server-side only (production uses a real provider).
  async requestOtp(dto: RequestOtpDto): Promise<{ destination: string; resendInSeconds: number }> {
    const identifier = this.identifierOf(dto.phone, dto.email);
    const code = this.otp.issue(identifier);
    if (this.config.get<string>('nodeEnv') === 'development') {
      this.logger.log(`DEV OTP for ${identifier}: ${code}`);
    }
    return { destination: this.mask(identifier), resendInSeconds: 30 };
  }

  async verifyOtp(dto: VerifyOtpDto): Promise<TokenPair & { user: PublicUser }> {
    const identifier = this.identifierOf(dto.phone, dto.email);
    if (!this.otp.verify(identifier, dto.code)) {
      throw new UnauthorizedException('otp_invalid');
    }
    const user = await this.findOrCreateUser(dto.phone, dto.email);
    const pair = await this.issueSession(user, null);
    return { ...pair, user: this.toPublicUser(user) };
  }

  // Email + password sign-in restricted to admin and hospital_manager. Returns
  // the standard token pair plus the user, including the mustChangePassword flag
  // so the client can force a rotation of a temporary password on first login.
  async passwordLogin(
    dto: PasswordLoginDto,
  ): Promise<TokenPair & { user: PublicUser & { mustChangePassword: boolean } }> {
    const user = await this.prisma.user.findUnique({ where: { email: dto.email } });
    // Uniform failure to avoid leaking which precondition failed (account
    // existence, role, block status, or password).
    if (
      !user ||
      user.deletedAt !== null ||
      user.status === 'blocked' ||
      !PASSWORD_LOGIN_ROLES.includes(user.role) ||
      !user.passwordHash ||
      !(await this.passwords.verify(dto.password, user.passwordHash))
    ) {
      throw new UnauthorizedException('invalid_credentials');
    }
    const pair = await this.issueSession(user, null);
    return {
      ...pair,
      user: { ...this.toPublicUser(user), mustChangePassword: user.mustChangePassword },
    };
  }

  // Authenticated password change. Verifies the current password, rejects reuse
  // of the same password, stores the new hash, and clears mustChangePassword.
  async changePassword(auth: AuthUser, dto: ChangePasswordDto): Promise<{ success: true }> {
    const user = await this.prisma.user.findUnique({ where: { id: auth.userId } });
    if (
      !user ||
      user.deletedAt !== null ||
      user.status === 'blocked' ||
      !PASSWORD_LOGIN_ROLES.includes(user.role) ||
      !user.passwordHash
    ) {
      throw new UnauthorizedException('invalid_credentials');
    }
    if (!(await this.passwords.verify(dto.currentPassword, user.passwordHash))) {
      throw new UnauthorizedException('invalid_credentials');
    }
    if (await this.passwords.verify(dto.newPassword, user.passwordHash)) {
      throw new BadRequestException('password_reuse');
    }
    const passwordHash = await this.passwords.hash(dto.newPassword);
    await this.prisma.user.update({
      where: { id: user.id },
      data: { passwordHash, mustChangePassword: false },
    });
    return { success: true };
  }

  async refresh(dto: RefreshTokenDto): Promise<TokenPair> {
    const hash = this.tokens.hashRefreshToken(dto.refreshToken);
    const session = await this.prisma.session.findFirst({
      where: { refreshTokenHash: hash, revokedAt: null, expiresAt: { gt: new Date() } },
      include: { user: true },
    });
    if (!session) {
      throw new UnauthorizedException('token_invalid');
    }
    await this.prisma.session.update({ where: { id: session.id }, data: { revokedAt: new Date() } });
    return this.issueSession(session.user, session.deviceId);
  }

  async logout(user: AuthUser, dto: LogoutDto): Promise<void> {
    await this.prisma.session.updateMany({
      where: { userId: user.userId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
    if (dto.deviceId) {
      await this.prisma.device.updateMany({
        where: { id: dto.deviceId, userId: user.userId },
        data: { isActive: false },
      });
    }
  }

  private async issueSession(user: User, deviceId: string | null): Promise<TokenPair> {
    const refreshToken = this.tokens.generateRefreshToken();
    const expiresAt = new Date(Date.now() + this.tokens.refreshTtlSeconds() * 1000);
    await this.prisma.session.create({
      data: {
        userId: user.id,
        deviceId: deviceId ?? undefined,
        refreshTokenHash: this.tokens.hashRefreshToken(refreshToken),
        expiresAt,
      },
    });
    const accessToken = await this.tokens.signAccessToken({
      sub: user.id,
      role: user.role,
      hospitalId: user.hospitalId,
    });
    return { accessToken, refreshToken };
  }

  private async findOrCreateUser(phone?: string, email?: string): Promise<User> {
    const where = phone ? { phone } : { email };
    const existing = await this.prisma.user.findFirst({ where });
    if (existing) {
      return existing;
    }
    return this.prisma.user.create({ data: { role: 'patient', phone, email } });
  }

  private identifierOf(phone?: string, email?: string): string {
    const identifier = phone ?? email;
    if (!identifier) {
      // Guarded by DTO validation; defensive only.
      throw new UnauthorizedException('missing_required_field');
    }
    return identifier;
  }

  private mask(identifier: string): string {
    if (identifier.includes('@')) {
      const [name, domain] = identifier.split('@');
      return `${name.slice(0, 1)}***@${domain}`;
    }
    return `***${identifier.slice(-2)}`;
  }

  private toPublicUser(user: User): PublicUser {
    return {
      id: user.id,
      role: user.role,
      phone: user.phone,
      email: user.email,
      displayName: user.displayName,
    };
  }
}
