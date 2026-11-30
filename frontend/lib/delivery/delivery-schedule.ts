export const READY_TO_DELIVERY_DAYS = 2;

const LIMA_DATE_FORMATTER = new Intl.DateTimeFormat('es-PE', {
  timeZone: 'America/Lima',
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
});

export function formatLimaDate(date?: string | Date | null): string {
  if (!date) return '';
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return '';
  return LIMA_DATE_FORMATTER.format(parsed);
}

export function resolveReadyAndEstimatedDates(input: {
  status?: string | null;
  readyAt?: string | Date | null;
  estimatedDeliveryAt?: string | Date | null;
  updatedAt?: string | Date | null;
}): {
  readyDate: Date | null;
  estimatedDeliveryDate: Date | null;
  readyLabel: string;
  estimatedDeliveryLabel: string;
} {
  let readyDate: Date | null = input.readyAt ? new Date(input.readyAt) : null;
  if (readyDate && Number.isNaN(readyDate.getTime())) readyDate = null;

  if (!readyDate && (input.status === 'READY' || input.status === 'COMPLETED') && input.updatedAt) {
    const fallback = new Date(input.updatedAt);
    if (!Number.isNaN(fallback.getTime())) readyDate = fallback;
  }

  let estimatedDeliveryDate: Date | null = input.estimatedDeliveryAt
    ? new Date(input.estimatedDeliveryAt)
    : null;
  if (estimatedDeliveryDate && Number.isNaN(estimatedDeliveryDate.getTime())) {
    estimatedDeliveryDate = null;
  }
  if (!estimatedDeliveryDate && readyDate) {
    estimatedDeliveryDate = new Date(
      readyDate.getTime() + READY_TO_DELIVERY_DAYS * 24 * 60 * 60 * 1000,
    );
  }

  return {
    readyDate,
    estimatedDeliveryDate,
    readyLabel: formatLimaDate(readyDate),
    estimatedDeliveryLabel: formatLimaDate(estimatedDeliveryDate),
  };
}
