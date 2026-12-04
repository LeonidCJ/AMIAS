export function normalizeOperationCode(raw: string): string {
  const trimmed = (raw || '').trim().toUpperCase();
  const withoutPrefix = trimmed.replace(/^(?:OP(?:ERACION|ERACIÓN)?|N[°ºO.]?)\s*[:.#\-]*\s*/i, '');
  return withoutPrefix.replace(/[\s\-_./#]+/g, '');
}

export function buildOperationCodeLookupVariants(raw: string, normalized: string): string[] {
  const variants = new Set<string>();
  const trimmed = (raw || '').trim();
  if (trimmed) variants.add(trimmed);
  if (trimmed.toUpperCase()) variants.add(trimmed.toUpperCase());
  if (normalized) {
    variants.add(normalized);
    variants.add(`OP-${normalized}`);
    variants.add(`#${normalized}`);
    if (/^\d+$/.test(normalized)) {
      const stripped = normalized.replace(/^0+/, '') || '0';
      variants.add(stripped);
      if (stripped.length < 6) {
        variants.add(stripped.padStart(6, '0'));
      }
      if (!normalized.startsWith('0')) {
        variants.add(`0${normalized}`);
      }
    }
  }
  return Array.from(variants);
}
