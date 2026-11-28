import { Injectable, UnauthorizedException } from '@nestjs/common';
import * as crypto from 'crypto';

export type JwtTokenType = 'access' | 'refresh' | '2fa';

@Injectable()
export class JwtService {
  private readonly accessSecret =
    process.env.JWT_ACCESS_SECRET ||
    process.env.JWT_SECRET ||
    (process.env.NODE_ENV === 'production' ? '' : 'access_secret');
  private readonly refreshSecret =
    process.env.JWT_REFRESH_SECRET ||
    process.env.JWT_SECRET ||
    (process.env.NODE_ENV === 'production' ? '' : 'refresh_secret');
  private readonly challengeSecret =
    process.env.JWT_2FA_SECRET || `${this.accessSecret}_2fa_challenge`;
  private readonly consumedChallengeJtis = new Map<string, number>();

  constructor() {
    if (process.env.NODE_ENV === 'production' && (!this.accessSecret || !this.refreshSecret)) {
      throw new Error('JWT_ACCESS_SECRET y JWT_REFRESH_SECRET son obligatorios en producción.');
    }
  }

  private getSecret(type: JwtTokenType): string {
    if (type === 'refresh') return this.refreshSecret;
    if (type === '2fa') return this.challengeSecret;
    return this.accessSecret;
  }

  sign(
    payload: object,
    type: JwtTokenType = 'access',
    expiresInMinutes: number = 120,
  ): string {
    const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
    const exp = Math.floor(Date.now() / 1000) + expiresInMinutes * 60;
    const body = Buffer.from(
      JSON.stringify({ ...payload, tokenUse: type, exp }),
    ).toString('base64url');

    const signature = crypto
      .createHmac('sha256', this.getSecret(type))
      .update(`${header}.${body}`)
      .digest('base64url');

    return `${header}.${body}.${signature}`;
  }

  verify(token: string, type: JwtTokenType = 'access'): any {
    try {
      const parts = token.split('.');
      if (parts.length !== 3) {
        throw new UnauthorizedException('Invalid token format');
      }
      const [header, body, signature] = parts;
      const parsedHeader = JSON.parse(Buffer.from(header, 'base64url').toString('utf8'));
      if (parsedHeader?.alg !== 'HS256') {
        throw new UnauthorizedException('Unsupported token algorithm');
      }

      const expectedSignature = crypto
        .createHmac('sha256', this.getSecret(type))
        .update(`${header}.${body}`)
        .digest('base64url');

      const sigBuf = Buffer.from(signature, 'utf8');
      const expBuf = Buffer.from(expectedSignature, 'utf8');
      if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
        throw new UnauthorizedException('Invalid token signature');
      }

      const payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
      if (typeof payload?.sub !== 'string' || !payload.sub || typeof payload?.exp !== 'number') {
        throw new UnauthorizedException('Malformed token payload');
      }
      if (payload.tokenUse && payload.tokenUse !== type) {
        throw new UnauthorizedException('Invalid token scope');
      }
      if (type === '2fa' && payload.tokenUse !== '2fa') {
        throw new UnauthorizedException('Invalid 2FA challenge token');
      }

      const graceMs =
        type === '2fa' || process.env.NODE_ENV === 'production' ? 0 : 7 * 24 * 60 * 60 * 1000;
      if (Date.now() >= payload.exp * 1000 + graceMs) {
        throw new UnauthorizedException('La sesión ha expirado. Por favor, inicia sesión nuevamente.');
      }

      return payload;
    } catch {
      throw new UnauthorizedException('Sesión inválida o expirada. Inicia sesión nuevamente.');
    }
  }

  consumeChallengeToken(jti: string, expSeconds: number): void {
    const now = Date.now();
    for (const [key, expiresAt] of this.consumedChallengeJtis.entries()) {
      if (expiresAt <= now) {
        this.consumedChallengeJtis.delete(key);
      }
    }
    if (!jti || this.consumedChallengeJtis.has(jti)) {
      throw new UnauthorizedException('El desafío de verificación ya fue utilizado o expiró.');
    }
    this.consumedChallengeJtis.set(jti, expSeconds * 1000);
  }
}
