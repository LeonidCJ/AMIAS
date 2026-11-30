import { DomainException } from '../../../core/exceptions/domain.exception';

export type DeliveryMode = 'LIMA_COURIER' | 'SHALOM';

export const LIMA_COURIER_FEE = 12;
export const SHALOM_FEE = 0;
export const DELIVERY_SCHEDULE_NOTICE =
  'Entregas y despachos de lunes a sábado (domingos no trabajamos).';

export const LIMA_COURIER_DISTRICTS = [
  'San Juan de Lurigancho (SJL)',
  'Santa Anita',
  'La Victoria',
  'El Agustino',
  'Rímac',
  'San Borja',
  'San Luis',
  'Callao',
  'San Miguel',
  'Independencia',
  'Breña',
  'San Martín de Porres',
  'Centro de Lima',
] as const;

function stripAccents(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

const DISTRICT_ALIAS_MAP = new Map<string, string>([
  ['sjl', 'San Juan de Lurigancho (SJL)'],
  ['san juan de lurigancho', 'San Juan de Lurigancho (SJL)'],
  ['san juan de lurigancho (sjl)', 'San Juan de Lurigancho (SJL)'],
  ['santa anita', 'Santa Anita'],
  ['la victoria', 'La Victoria'],
  ['el agustino', 'El Agustino'],
  ['rimac', 'Rímac'],
  ['san borja', 'San Borja'],
  ['san luis', 'San Luis'],
  ['callao', 'Callao'],
  ['san miguel', 'San Miguel'],
  ['independencia', 'Independencia'],
  ['brena', 'Breña'],
  ['smp', 'San Martín de Porres'],
  ['san martin de porres', 'San Martín de Porres'],
  ['centro de lima', 'Centro de Lima'],
  ['cercado de lima', 'Centro de Lima'],
]);

export function resolveLimaCourierDistrict(raw?: string | null): string | null {
  if (!raw || !raw.trim()) return null;
  const normalized = stripAccents(raw);
  if (DISTRICT_ALIAS_MAP.has(normalized)) {
    return DISTRICT_ALIAS_MAP.get(normalized)!;
  }
  const exact = LIMA_COURIER_DISTRICTS.find((d) => stripAccents(d) === normalized);
  return exact || null;
}

export interface OrderDeliveryInput {
  deliveryMode?: string | null;
  deliveryDistrict?: string | null;
  deliveryAddress?: string | null;
  deliveryReference?: string | null;
  recipientDni?: string | null;
  recipientFullName?: string | null;
  recipientPhone?: string | null;
  shalomAgencyAddress?: string | null;
}

export interface ResolvedOrderDelivery {
  deliveryMode: DeliveryMode;
  shippingCost: number;
  deliveryDistrict: string | null;
  deliveryAddress: string | null;
  deliveryReference: string | null;
  recipientDni: string | null;
  recipientFullName: string | null;
  recipientPhone: string | null;
  shalomAgencyAddress: string | null;
}

function validateDni(raw?: string | null): string {
  const digits = (raw || '').replace(/\D/g, '');
  if (!/^\d{8}$/.test(digits)) {
    throw new DomainException(
      'Para envíos por Shalom debes ingresar un DNI válido de 8 dígitos.',
    );
  }
  return digits;
}

function validatePhone(raw?: string | null): string {
  const clean = (raw || '').trim();
  const digits = clean.replace(/\D/g, '');
  if (digits.length < 9) {
    throw new DomainException(
      'Para envíos por Shalom debes ingresar un celular de contacto válido (mínimo 9 dígitos).',
    );
  }
  return clean;
}

/**
 * Authoritatively validates and resolves shipping mode and tariff for checkout orders.
 * When `deliveryMode` is omitted (e.g. legacy API/load test payloads), preserves zero fee compatibility.
 */
export function resolveOrderDelivery(input: OrderDeliveryInput): ResolvedOrderDelivery {
  if (!input.deliveryMode) {
    return {
      deliveryMode: 'LIMA_COURIER',
      shippingCost: 0,
      deliveryDistrict: resolveLimaCourierDistrict(input.deliveryDistrict) || input.deliveryDistrict?.trim() || null,
      deliveryAddress: input.deliveryAddress?.trim() || null,
      deliveryReference: input.deliveryReference?.trim() || null,
      recipientDni: null,
      recipientFullName: null,
      recipientPhone: null,
      shalomAgencyAddress: null,
    };
  }

  const normalizedMode = input.deliveryMode.trim().toUpperCase();
  if (normalizedMode !== 'LIMA_COURIER' && normalizedMode !== 'SHALOM') {
    throw new DomainException(
      "Modalidad de envío inválida. Elige 'LIMA_COURIER' (Motorizado Lima S/ 12) o 'SHALOM' (Provincia / Agencia).",
    );
  }

  if (normalizedMode === 'LIMA_COURIER') {
    const resolvedDistrict = resolveLimaCourierDistrict(input.deliveryDistrict);
    if (!resolvedDistrict) {
      throw new DomainException(
        'El distrito seleccionado no está dentro de la cobertura de motorizado en Lima (S/ 12). Selecciona un distrito cubierto o cambia a envío por Shalom.',
      );
    }
    const cleanAddress = input.deliveryAddress?.trim() || '';
    if (cleanAddress.length < 5) {
      throw new DomainException(
        'Ingresa tu dirección exacta en Lima para programar el envío en motorizado.',
      );
    }

    return {
      deliveryMode: 'LIMA_COURIER',
      shippingCost: LIMA_COURIER_FEE,
      deliveryDistrict: resolvedDistrict,
      deliveryAddress: cleanAddress,
      deliveryReference: input.deliveryReference?.trim() || null,
      recipientDni: null,
      recipientFullName: null,
      recipientPhone: null,
      shalomAgencyAddress: null,
    };
  }

  const dni = validateDni(input.recipientDni);
  const fullName = input.recipientFullName?.trim() || '';
  if (fullName.length < 3) {
    throw new DomainException(
      'Ingresa el nombre completo del destinatario que recogerá en Shalom.',
    );
  }
  const phone = validatePhone(input.recipientPhone);
  const shalomAddress = input.shalomAgencyAddress?.trim() || '';
  if (shalomAddress.length < 5) {
    throw new DomainException(
      'Ingresa la ciudad y dirección de la agencia Shalom cercana para el envío.',
    );
  }

  return {
    deliveryMode: 'SHALOM',
    shippingCost: SHALOM_FEE,
    deliveryDistrict: null,
    deliveryAddress: null,
    deliveryReference: input.deliveryReference?.trim() || null,
    recipientDni: dni,
    recipientFullName: fullName,
    recipientPhone: phone,
    shalomAgencyAddress: shalomAddress,
  };
}

export function validateProfileDeliveryPreferences(
  input: OrderDeliveryInput,
): Partial<OrderDeliveryInput> {
  const mode = input.deliveryMode?.trim().toUpperCase();
  if (mode && mode !== 'LIMA_COURIER' && mode !== 'SHALOM') {
    throw new DomainException("Modalidad de entrega inválida. Usa 'LIMA_COURIER' o 'SHALOM'.");
  }

  let resolvedDistrict = input.deliveryDistrict;
  if (mode !== 'SHALOM' && input.deliveryDistrict && input.deliveryDistrict.trim()) {
    const matched = resolveLimaCourierDistrict(input.deliveryDistrict);
    if (!matched) {
      throw new DomainException(
        'Distrito fuera de la cobertura de motorizado en Lima (S/ 12). Elige uno de la lista o cambia a Shalom.',
      );
    }
    resolvedDistrict = matched;
  }

  let cleanDni = input.recipientDni;
  if (input.recipientDni && input.recipientDni.trim()) {
    cleanDni = validateDni(input.recipientDni);
  }

  return {
    ...(mode ? { deliveryMode: mode } : {}),
    ...(resolvedDistrict !== undefined ? { deliveryDistrict: resolvedDistrict } : {}),
    ...(cleanDni !== undefined ? { recipientDni: cleanDni } : {}),
  };
}
