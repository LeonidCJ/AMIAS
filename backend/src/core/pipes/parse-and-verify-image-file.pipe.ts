import { BadRequestException, Injectable, PipeTransform } from '@nestjs/common';
import * as path from 'path';
import { sanitizeSvgBuffer } from '../security/svg-sanitizer.util';

export interface UploadedFilePayload {
  buffer: Buffer;
  originalname: string;
  size: number;
  mimetype?: string;
}

const MAX_RECEIPT_SIZE_BYTES = 10 * 1024 * 1024;
const MAX_DTF_ARTWORK_SIZE_BYTES = 10 * 1024 * 1024;
const RECEIPT_MIMES = ['image/jpeg', 'image/png', 'application/pdf'];
const RECEIPT_EXTS = ['.jpg', '.jpeg', '.png', '.pdf'];
const DTF_RASTER_MIMES = ['image/jpeg', 'image/png', 'image/webp'];
const DTF_EXTS = ['.jpg', '.jpeg', '.png', '.webp', '.svg'];

@Injectable()
export class ParseAndVerifyImageFilePipe implements PipeTransform {
  async transform(file: UploadedFilePayload): Promise<UploadedFilePayload> {
    if (!file || !file.buffer || file.buffer.length === 0) {
      throw new BadRequestException('No se adjuntó ningún archivo válido.');
    }
    if (file.buffer.length > MAX_RECEIPT_SIZE_BYTES) {
      throw new BadRequestException('El comprobante no debe superar los 10 MB.');
    }

    const ext = path.extname(file.originalname || '').toLowerCase();
    if (ext && !RECEIPT_EXTS.includes(ext)) {
      throw new BadRequestException('Extensión de archivo no permitida. Usa JPG, PNG o PDF.');
    }

    const { fileTypeFromBuffer } = await import('file-type');
    const detectedType = await fileTypeFromBuffer(file.buffer);
    if (!detectedType || !RECEIPT_MIMES.includes(detectedType.mime)) {
      throw new BadRequestException(
        `Firma binaria (Magic Bytes) inválida: '${detectedType?.mime || 'desconocido'}'. Solo se acepta JPEG, PNG o PDF.`,
      );
    }

    return file;
  }
}

@Injectable()
export class ParseAndVerifyDtfArtworkPipe implements PipeTransform {
  async transform(file: UploadedFilePayload): Promise<UploadedFilePayload> {
    if (!file || !file.buffer || file.buffer.length === 0) {
      throw new BadRequestException('No se adjuntó ningún diseño DTF válido.');
    }
    if (file.buffer.length > MAX_DTF_ARTWORK_SIZE_BYTES) {
      throw new BadRequestException('El archivo de arte DTF no debe superar los 10 MB.');
    }

    const ext = path.extname(file.originalname || '').toLowerCase();
    if (!ext || !DTF_EXTS.includes(ext)) {
      throw new BadRequestException('Extensión no permitida para arte DTF. Usa PNG, JPG, WEBP o SVG.');
    }

    if (ext === '.svg' || file.mimetype === 'image/svg+xml') {
      const sanitizedBuffer = sanitizeSvgBuffer(file.buffer);
      return {
        ...file,
        buffer: sanitizedBuffer,
        size: sanitizedBuffer.length,
        mimetype: 'image/svg+xml',
      };
    }

    const { fileTypeFromBuffer } = await import('file-type');
    const detectedType = await fileTypeFromBuffer(file.buffer);
    if (!detectedType || !DTF_RASTER_MIMES.includes(detectedType.mime)) {
      throw new BadRequestException(
        `Firma binaria inválida para arte DTF: '${detectedType?.mime || 'desconocido'}'.`,
      );
    }

    return {
      ...file,
      mimetype: detectedType.mime,
    };
  }
}
