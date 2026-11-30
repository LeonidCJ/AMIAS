export const READY_TO_DELIVERY_DAYS = 2;

const LIMA_DATE_FORMATTER = new Intl.DateTimeFormat('es-PE', {
  timeZone: 'America/Lima',
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
});

export function addDaysToDate(date: Date | string, days = READY_TO_DELIVERY_DAYS): Date {
  const base = date instanceof Date ? new Date(date.getTime()) : new Date(date);
  return new Date(base.getTime() + days * 24 * 60 * 60 * 1000);
}

export function resolveOrderReadyAt(order: {
  status: string;
  readyAt?: Date | string | null;
  updatedAt?: Date | string | null;
}): Date | null {
  if (order.readyAt) {
    const parsed = new Date(order.readyAt);
    if (!Number.isNaN(parsed.getTime())) return parsed;
  }
  if ((order.status === 'READY' || order.status === 'COMPLETED') && order.updatedAt) {
    const fallback = new Date(order.updatedAt);
    if (!Number.isNaN(fallback.getTime())) return fallback;
  }
  return null;
}

export function computeEstimatedDeliveryAt(
  readyAt: Date | string | null | undefined,
): Date | null {
  if (!readyAt) return null;
  const parsed = new Date(readyAt);
  if (Number.isNaN(parsed.getTime())) return null;
  return addDaysToDate(parsed, READY_TO_DELIVERY_DAYS);
}

export function formatLimaDate(date: Date | string | null | undefined): string {
  if (!date) return '';
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return '';
  return LIMA_DATE_FORMATTER.format(parsed);
}
