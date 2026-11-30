import { BadRequestException } from '@nestjs/common';

const MAX_SVG_BYTES = 10 * 1024 * 1024;

const DANGEROUS_SVG_TAGS = [
  /<script\b[\s\S]*?<\/script>/gi,
  /<script\b[^>]*\/?>/gi,
  /<foreignObject\b[\s\S]*?<\/foreignObject>/gi,
  /<foreignObject\b[^>]*\/?>/gi,
  /<(iframe|object|embed|applet|base|meta|link)\b[\s\S]*?<\/\1>/gi,
  /<(iframe|object|embed|applet|base|meta|link)\b[^>]*\/?>/gi,
  /<!DOCTYPE[\s\S]*?(?:\[[\s\S]*?\]\s*)?>/gi,
  /<!ENTITY[\s\S]*?>/gi,
  /<\?xml-stylesheet[\s\S]*?\?>/gi,
];

const MALICIOUS_DETECTION_RE =
  /<script[\s>]|<foreignObject[\s>]|<!ENTITY\b|<!DOCTYPE[\s\S]*<!ENTITY|on\w+\s*=|javascript:|vbscript:|data:text\/html/i;

export function hasMaliciousSvgConstructs(rawSvg: string): boolean {
  return MALICIOUS_DETECTION_RE.test(rawSvg);
}

export function sanitizeSvgMarkup(rawSvg: string): string {
  if (!rawSvg || typeof rawSvg !== 'string') {
    throw new BadRequestException('El archivo SVG está vacío o corrupto.');
  }
  if (Buffer.byteLength(rawSvg, 'utf8') > MAX_SVG_BYTES) {
    throw new BadRequestException('El archivo SVG supera el límite máximo permitido (10 MB).');
  }

  let cleaned = rawSvg.replace(/^\uFEFF/, '').trim();
  for (const pattern of DANGEROUS_SVG_TAGS) {
    cleaned = cleaned.replace(pattern, '');
  }

  // Elimina manejadores de eventos inline (onload, onerror, onclick, etc.)
  cleaned = cleaned.replace(/\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '');

  // Neutraliza atributos href/xlink:href/src con esquemas peligrosos o URLs externas
  cleaned = cleaned.replace(
    /\s+(?:xlink:)?(href|src|action|formaction)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/gi,
    (_m, _attr, v1, v2, v3) => {
      const val = (v1 ?? v2 ?? v3 ?? '').trim();
      if (!val || val.startsWith('#')) {
        return _m;
      }
      if (/^(?:data:image\/(?:png|jpeg|jpg|webp))/i.test(val)) {
        return _m;
      }
      return '';
    },
  );

  // Elimina CSS peligroso (expression(), @import, url externas) en atributos y bloques <style>
  cleaned = cleaned
    .replace(/\s+style\s*=\s*(?:"([^"]*)"|'([^']*)')/gi, (full, s1, s2) => {
      const css = s1 ?? s2 ?? '';
      if (/expression\s*\(|javascript:|vbscript:|url\s*\(\s*['"]?(?:https?:|\/\/|data:text)/i.test(css)) {
        return '';
      }
      return full;
    })
    .replace(/<style\b[\s\S]*?<\/style>/gi, (block) =>
      block
        .replace(/@import[^;]*;?/gi, '')
        .replace(/expression\s*\([^)]*\)/gi, '')
        .replace(/url\s*\(\s*['"]?(?:https?:|\/\/|javascript:|vbscript:|data:text)[^)]*\)/gi, 'none'),
    );

  const svgStart = cleaned.search(/<svg\b[^>]*>/i);
  const svgEnd = cleaned.toLowerCase().lastIndexOf('</svg>');
  if (svgStart === -1 || svgEnd === -1 || svgEnd < svgStart) {
    throw new BadRequestException('El archivo no contiene una estructura <svg> válida.');
  }

  return cleaned.slice(svgStart, svgEnd + 6).trim();
}

export function sanitizeSvgBuffer(buffer: Buffer): Buffer {
  const raw = buffer.toString('utf8');
  const sanitized = sanitizeSvgMarkup(raw);
  return Buffer.from(sanitized, 'utf8');
}
