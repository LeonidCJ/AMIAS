import { BadRequestException, HttpException, HttpStatus } from '@nestjs/common';

const RATE_WINDOW_MS = 10 * 60 * 1000;
const COOLDOWN_MS = 20 * 1000;
const MAX_REQUESTS_PER_WINDOW = 3;

const submissionLog = new Map<string, number[]>();

const BLOCKED_TERMS = [
  'puta', 'puto', 'putita', 'putito', 'mierda', 'ctm', 'conchatumadre', 'conchesumadre',
  'hdp', 'hijueputa', 'hijodeputa', 'imbecil', 'idiota', 'estupido', 'estupida',
  'tarado', 'tarada', 'retrasado', 'retrasada', 'mongol', 'mongolo', 'maricon',
  'marica', 'cabro', 'rosquete', 'zorra', 'perra', 'malparido', 'malparida',
  'baboso', 'babosa', 'pendejo', 'pendeja', 'cagada', 'verga', 'pinga', 'chupapija',
  'cojudo', 'cojuda', 'webon', 'huevon', 'wevon', 'gonorrea', 'careverga',
  'matate', 'matarte', 'muere', 'suicida', 'violar', 'violador',
  'fuck', 'fucker', 'fucking', 'bitch', 'asshole', 'whore', 'slut', 'cunt',
  'dickhead', 'motherfucker', 'faggot', 'nigger', 'nigga', 'retard', 'kys',
];

function normalizeForModeration(raw: string): string {
  return raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/0/g, 'o')
    .replace(/1/g, 'i')
    .replace(/3/g, 'e')
    .replace(/4/g, 'a')
    .replace(/5/g, 's')
    .replace(/@/g, 'a')
    .replace(/\$/g, 's');
}

function containsBlockedLanguage(raw: string): boolean {
  const normalized = normalizeForModeration(raw);
  const words = normalized.split(/[^a-z]+/).filter(Boolean);
  for (const word of words) {
    if (BLOCKED_TERMS.includes(word)) return true;
  }
  const squashed = normalized.replace(/[^a-z]/g, '');
  const compactBlocked = ['conchatumadre', 'conchesumadre', 'hijodeputa', 'motherfucker', 'chupapija'];
  return compactBlocked.some((term) => squashed.includes(term));
}

function containsSpamOrPersonalData(raw: string): boolean {
  if (/(https?:\/\/|www\.|\.(com|pe|net|org|io|xyz|tk|me)(\/|\b)|wa\.me|t\.me)/i.test(raw)) {
    return true;
  }
  // Evita publicación de teléfonos personales o acoso por número (8+ dígitos seguidos o separados)
  const digitsOnly = raw.replace(/[\s\-().+]/g, '');
  if (/\d{8,}/.test(digitsOnly)) {
    return true;
  }
  if (/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i.test(raw)) {
    return true;
  }
  return false;
}

export function enforceRequestRateLimit(key: string): void {
  const now = Date.now();
  if (submissionLog.size > 500) {
    for (const [k, list] of submissionLog.entries()) {
      const valid = list.filter((ts) => now - ts < RATE_WINDOW_MS);
      if (valid.length === 0) submissionLog.delete(k);
      else submissionLog.set(k, valid);
    }
  }
  const history = (submissionLog.get(key) || []).filter((ts) => now - ts < RATE_WINDOW_MS);

  if (history.length > 0 && now - history[history.length - 1] < COOLDOWN_MS) {
    throw new HttpException(
      'Por favor espera unos segundos antes de enviar otra sugerencia.',
      HttpStatus.TOO_MANY_REQUESTS,
    );
  }
  if (history.length >= MAX_REQUESTS_PER_WINDOW) {
    throw new HttpException(
      'Alcanzaste el límite temporal de sugerencias. Intenta nuevamente en unos minutos.',
      HttpStatus.TOO_MANY_REQUESTS,
    );
  }

  history.push(now);
  submissionLog.set(key, history);
}

export function validateSafeProductSuggestion(title: string, details?: string): void {
  const cleanTitle = title.trim();
  if (cleanTitle.length < 2) {
    throw new BadRequestException('Describe brevemente el corte, color o concierto.');
  }
  if (/(.)\1{6,}/.test(cleanTitle) || (details && /(.)\1{8,}/.test(details))) {
    throw new BadRequestException('El texto contiene caracteres repetidos no válidos.');
  }

  const combined = [cleanTitle, details || ''].join(' ').trim();
  if (containsSpamOrPersonalData(combined)) {
    throw new BadRequestException(
      'No se permiten enlaces externos, correos ni números telefónicos en las solicitudes.',
    );
  }
  if (containsBlockedLanguage(combined)) {
    throw new BadRequestException(
      'Por favor mantén un lenguaje respetuoso enfocado en prendas, colores o conciertos.',
    );
  }
}
