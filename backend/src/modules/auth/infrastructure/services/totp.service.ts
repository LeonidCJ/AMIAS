import { Injectable } from '@nestjs/common';
import * as crypto from 'crypto';
import * as QRCode from 'qrcode';

const BASE32_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

@Injectable()
export class TotpService {
  private readonly encryptionKey: Buffer;

  constructor() {
    const rawKey = process.env.TOTP_ENCRYPTION_KEY || process.env.JWT_ACCESS_SECRET;
    if (process.env.NODE_ENV === 'production' && !rawKey) {
      throw new Error('TOTP_ENCRYPTION_KEY o JWT_ACCESS_SECRET es obligatorio en producción.');
    }
    this.encryptionKey = crypto
      .createHash('sha256')
      .update(rawKey || 'amias_totp_key')
      .digest();
  }

  generateBase32Secret(byteLength = 20): string {
    const bytes = crypto.randomBytes(byteLength);
    let bits = '';
    for (const byte of bytes) {
      bits += byte.toString(2).padStart(8, '0');
    }
    let output = '';
    for (let i = 0; i < bits.length; i += 5) {
      const chunk = bits.slice(i, i + 5).padEnd(5, '0');
      output += BASE32_ALPHABET[parseInt(chunk, 2)];
    }
    return output;
  }

  private decodeBase32(secret: string): Buffer {
    const cleaned = secret.toUpperCase().replace(/[^A-Z2-7]/g, '');
    let bits = '';
    for (const char of cleaned) {
      const idx = BASE32_ALPHABET.indexOf(char);
      if (idx >= 0) {
        bits += idx.toString(2).padStart(5, '0');
      }
    }
    const bytes: number[] = [];
    for (let i = 0; i + 8 <= bits.length; i += 8) {
      bytes.push(parseInt(bits.slice(i, i + 8), 2));
    }
    return Buffer.from(bytes);
  }

  private generateCodeForStep(secret: string, step: number): string {
    const key = this.decodeBase32(secret);
    const counter = Buffer.alloc(8);
    counter.writeBigUInt64BE(BigInt(step), 0);

    const hmac = crypto.createHmac('sha1', key).update(counter).digest();
    const offset = hmac[hmac.length - 1] & 0x0f;
    const code =
      ((hmac[offset] & 0x7f) << 24) |
      ((hmac[offset + 1] & 0xff) << 16) |
      ((hmac[offset + 2] & 0xff) << 8) |
      (hmac[offset + 3] & 0xff);

    return String(code % 1_000_000).padStart(6, '0');
  }

  verifyTotpCode(
    secret: string,
    rawCode: string,
    windowSkew = 1,
  ): { valid: boolean; matchedStep: number | null } {
    const normalized = rawCode.replace(/\s+/g, '');
    if (!/^\d{6}$/.test(normalized)) {
      return { valid: false, matchedStep: null };
    }

    const currentStep = Math.floor(Date.now() / 1000 / 30);
    const candidateBuf = Buffer.from(normalized, 'utf8');

    for (let offset = -windowSkew; offset <= windowSkew; offset += 1) {
      const step = currentStep + offset;
      const expected = this.generateCodeForStep(secret, step);
      const expectedBuf = Buffer.from(expected, 'utf8');
      if (
        expectedBuf.length === candidateBuf.length &&
        crypto.timingSafeEqual(expectedBuf, candidateBuf)
      ) {
        return { valid: true, matchedStep: step };
      }
    }

    return { valid: false, matchedStep: null };
  }

  encryptSecret(plainSecret: string): string {
    const iv = crypto.randomBytes(12);
    const cipher = crypto.createCipheriv('aes-256-gcm', this.encryptionKey, iv);
    const encrypted = Buffer.concat([cipher.update(plainSecret, 'utf8'), cipher.final()]);
    const tag = cipher.getAuthTag();
    return `${iv.toString('base64')}.${tag.toString('base64')}.${encrypted.toString('base64')}`;
  }

  decryptSecret(payload: string): string {
    const [ivB64, tagB64, encB64] = payload.split('.');
    const decipher = crypto.createDecipheriv(
      'aes-256-gcm',
      this.encryptionKey,
      Buffer.from(ivB64, 'base64'),
    );
    decipher.setAuthTag(Buffer.from(tagB64, 'base64'));
    const decrypted = Buffer.concat([
      decipher.update(Buffer.from(encB64, 'base64')),
      decipher.final(),
    ]);
    return decrypted.toString('utf8');
  }

  generateBackupCodes(count = 6): { plainCodes: string[]; hashedCodes: string[] } {
    const plainCodes: string[] = [];
    const hashedCodes: string[] = [];
    for (let i = 0; i < count; i += 1) {
      const raw = crypto.randomBytes(4).toString('hex').toUpperCase();
      const code = `${raw.slice(0, 4)}-${raw.slice(4, 8)}`;
      plainCodes.push(code);
      hashedCodes.push(this.hashBackupCode(code));
    }
    return { plainCodes, hashedCodes };
  }

  hashBackupCode(code: string): string {
    const normalized = code.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
    return crypto.createHmac('sha256', this.encryptionKey).update(normalized).digest('hex');
  }

  async createEnrollmentAssets(email: string, secret: string) {
    const label = encodeURIComponent(`AMIAS:${email}`);
    const issuer = encodeURIComponent('AMIAS');
    const otpauthUrl = `otpauth://totp/${label}?secret=${secret}&issuer=${issuer}&algorithm=SHA1&digits=6&period=30`;
    const qrCodeDataUrl = await QRCode.toDataURL(otpauthUrl, {
      margin: 1,
      width: 220,
      color: { dark: '#121212', light: '#ffffff' },
    });
    return { secret, otpauthUrl, qrCodeDataUrl };
  }
}
