import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { v2 as cloudinary } from 'cloudinary';
import { sanitizeSvgBuffer, sanitizeSvgMarkup } from '../security/svg-sanitizer.util';

export type CloudinaryFolder =
  | 'amias/catalog'
  | 'amias/deliveries'
  | 'amias/receipts'
  | 'amias/dtf-arts';

@Injectable()
export class CloudinaryMediaService {
  private readonly logger = new Logger(CloudinaryMediaService.name);
  private readonly configured: boolean;

  constructor() {
    const cloudName = (process.env.CLOUDINARY_CLOUD_NAME || '').trim();
    const apiKey = (process.env.CLOUDINARY_API_KEY || '').trim();
    const apiSecret = (process.env.CLOUDINARY_API_SECRET || '').trim();
    this.configured = Boolean(cloudName && apiKey && apiSecret);

    if (this.configured) {
      cloudinary.config({
        cloud_name: cloudName,
        api_key: apiKey,
        api_secret: apiSecret,
        secure: true,
      });
    }
  }

  isConfigured(): boolean {
    return this.configured;
  }

  private detectMimeAndExt(fileName: string, dataUri?: string): { mime: string; ext: string } {
    if (dataUri) {
      const m = dataUri.match(/^data:(image\/[a-z0-9.+-]+|application\/pdf);base64,/i);
      if (m) {
        const mime = m[1].toLowerCase();
        const ext = mime.includes('pdf')
          ? 'pdf'
          : mime.includes('svg')
            ? 'svg'
            : mime.includes('jpeg') || mime.includes('jpg')
              ? 'jpg'
              : mime.includes('webp')
                ? 'webp'
                : 'png';
        return { mime, ext };
      }
    }
    const lower = (fileName || '').toLowerCase();
    if (lower.endsWith('.pdf')) return { mime: 'application/pdf', ext: 'pdf' };
    if (lower.endsWith('.jpg') || lower.endsWith('.jpeg')) return { mime: 'image/jpeg', ext: 'jpg' };
    if (lower.endsWith('.webp')) return { mime: 'image/webp', ext: 'webp' };
    if (lower.endsWith('.svg')) return { mime: 'image/svg+xml', ext: 'svg' };
    return { mime: 'image/png', ext: 'png' };
  }

  private sanitizeIfSvgDataUri(rawInput: string): string {
    const svgMatch = rawInput.match(/^data:image\/svg\+xml;base64,([A-Za-z0-9+/=]+)$/i);
    if (!svgMatch) return rawInput;
    const rawSvg = Buffer.from(svgMatch[1], 'base64').toString('utf8');
    const cleanSvg = sanitizeSvgMarkup(rawSvg);
    return `data:image/svg+xml;base64,${Buffer.from(cleanSvg, 'utf8').toString('base64')}`;
  }

  private uploadBufferStream(
    buffer: Buffer,
    options: Record<string, any>,
  ): Promise<{ secure_url: string; public_id: string }> {
    return new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(options, (err, res) => {
        if (err || !res) return reject(err || new Error('Cloudinary no devolvió resultado.'));
        resolve({ secure_url: res.secure_url, public_id: res.public_id });
      });
      stream.end(buffer);
    });
  }

  async uploadPublicCatalogImage(
    rawInput?: string | null,
    folder: 'amias/catalog' | 'amias/deliveries' = 'amias/catalog',
  ): Promise<string | null> {
    if (!rawInput) return null;
    const trimmed = rawInput.trim();
    if (!trimmed) return null;
    if (/^(?:javascript|vbscript|data:text\/html):/i.test(trimmed)) {
      throw new BadRequestException('URL de imagen no permitida.');
    }
    const isAllowedScheme =
      /^https?:\/\//i.test(trimmed) ||
      (trimmed.startsWith('/') && !trimmed.startsWith('//')) ||
      /^data:image\/(png|jpeg|jpg|webp|svg\+xml);base64,/i.test(trimmed);
    if (!isAllowedScheme) {
      throw new BadRequestException('Formato o esquema de imagen no soportado.');
    }

    const normalized = trimmed.startsWith('data:image/svg+xml')
      ? this.sanitizeIfSvgDataUri(trimmed)
      : trimmed;

    if (!normalized.startsWith('data:image/') || !this.configured) {
      return normalized;
    }

    try {
      const res = await cloudinary.uploader.upload(normalized, {
        folder,
        resource_type: 'image',
        type: 'upload',
        transformation: [{ quality: 'auto', fetch_format: 'auto' }],
      });
      return res.secure_url;
    } catch (err: any) {
      this.logger.warn(`Fallback a Data URI en catálogo (Cloudinary: ${err?.message || err})`);
      return normalized;
    }
  }

  async uploadPrivateBuffer(
    buffer: Buffer,
    fileName: string,
    folder: 'amias/receipts' | 'amias/dtf-arts',
  ): Promise<string> {
    const { mime, ext } = this.detectMimeAndExt(fileName);
    const safeBuffer = ext === 'svg' ? sanitizeSvgBuffer(buffer) : buffer;
    const fallbackDataUri = `data:${mime};base64,${safeBuffer.toString('base64')}`;
    if (!this.configured) return fallbackDataUri;

    const resourceType = ext === 'pdf' ? 'raw' : 'image';
    try {
      const res = await this.uploadBufferStream(safeBuffer, {
        folder,
        resource_type: resourceType,
        type: 'private',
      });
      return `cld-private://${resourceType}/${res.public_id}|${ext}`;
    } catch (err: any) {
      this.logger.warn(`Fallback local en ${folder} (Cloudinary: ${err?.message || err})`);
      return fallbackDataUri;
    }
  }

  async uploadPrivateDataUri(
    dataUri: string,
    folder: 'amias/receipts' | 'amias/dtf-arts',
  ): Promise<string> {
    if (!dataUri.startsWith('data:')) return dataUri;
    const safeDataUri = dataUri.startsWith('data:image/svg+xml')
      ? this.sanitizeIfSvgDataUri(dataUri)
      : dataUri;
    if (!this.configured) return safeDataUri;

    const comma = safeDataUri.indexOf(',');
    if (comma === -1) return safeDataUri;
    const { ext } = this.detectMimeAndExt('', safeDataUri);
    const buf = Buffer.from(safeDataUri.slice(comma + 1), 'base64');
    return this.uploadPrivateBuffer(buf, `upload.${ext}`, folder);
  }

  resolvePrivateSignedUrl(storedRef: string, expiresSeconds = 900): string | null {
    if (!storedRef) return null;
    if (storedRef.startsWith('http://') || storedRef.startsWith('https://')) {
      return storedRef;
    }
    if (!storedRef.startsWith('cld-private://') || !this.configured) {
      return null;
    }
    const rawBody = storedRef.slice('cld-private://'.length);
    const [pathPart, ext = 'png'] = rawBody.split('|');
    const slashIdx = pathPart.indexOf('/');
    if (slashIdx === -1) return null;
    const resourceType = pathPart.slice(0, slashIdx) as 'image' | 'raw';
    const publicId = pathPart.slice(slashIdx + 1);
    const expiresAt = Math.floor(Date.now() / 1000) + expiresSeconds;

    return cloudinary.utils.private_download_url(publicId, ext, {
      resource_type: resourceType,
      type: 'private',
      expires_at: expiresAt,
    });
  }

  resolvePrivateDeliveryUrl(storedRef: string): string | null {
    if (!storedRef) return null;
    if (storedRef.startsWith('http://') || storedRef.startsWith('https://')) {
      return storedRef;
    }
    if (!storedRef.startsWith('cld-private://') || !this.configured) {
      return null;
    }
    const rawBody = storedRef.slice('cld-private://'.length);
    const [pathPart, ext = 'png'] = rawBody.split('|');
    const slashIdx = pathPart.indexOf('/');
    if (slashIdx === -1) return null;
    const resourceType = pathPart.slice(0, slashIdx) as 'image' | 'raw';
    const publicId = pathPart.slice(slashIdx + 1);
    if (resourceType === 'raw') return null;

    return cloudinary.url(publicId, {
      resource_type: 'image',
      type: 'private',
      sign_url: true,
      secure: true,
      format: ext,
    });
  }

  async destroyPrivateAssets(storedRefs: (string | null | undefined)[]): Promise<number> {
    if (!this.configured) return 0;
    const uniqueRefs = Array.from(
      new Set(storedRefs.filter((r): r is string => Boolean(r && r.startsWith('cld-private://')))),
    );
    let destroyed = 0;

    for (const ref of uniqueRefs) {
      const rawBody = ref.slice('cld-private://'.length);
      const [pathPart] = rawBody.split('|');
      const slashIdx = pathPart.indexOf('/');
      if (slashIdx === -1) continue;
      const resourceType = pathPart.slice(0, slashIdx) === 'raw' ? 'raw' : 'image';
      const publicId = pathPart.slice(slashIdx + 1);
      if (!publicId) continue;

      try {
        await cloudinary.uploader.destroy(publicId, {
          resource_type: resourceType,
          type: 'private',
          invalidate: true,
        });
        destroyed += 1;
      } catch (err: any) {
        this.logger.warn(`No se pudo eliminar asset privado '${publicId}': ${err?.message || err}`);
      }
    }

    return destroyed;
  }
}
