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

export interface DeliveryFormValues {
  deliveryMode: DeliveryMode;
  deliveryDistrict: string;
  deliveryAddress: string;
  deliveryReference: string;
  recipientDni: string;
  recipientFullName: string;
  recipientPhone: string;
  shalomAgencyAddress: string;
}

export const EMPTY_DELIVERY_VALUES: DeliveryFormValues = {
  deliveryMode: 'LIMA_COURIER',
  deliveryDistrict: '',
  deliveryAddress: '',
  deliveryReference: '',
  recipientDni: '',
  recipientFullName: '',
  recipientPhone: '',
  shalomAgencyAddress: '',
};

export function getShippingFee(mode: DeliveryMode): number {
  return mode === 'LIMA_COURIER' ? LIMA_COURIER_FEE : SHALOM_FEE;
}

export function normalizeLimaDistrictSelection(raw?: string | null): string {
  const clean = (raw || '').trim();
  if (!clean) return '';
  const match = LIMA_COURIER_DISTRICTS.find(
    (d) => d.toLowerCase() === clean.toLowerCase(),
  );
  return match || clean;
}

export function profileToDeliveryValues(profile?: {
  deliveryMode?: string | null;
  deliveryDistrict?: string | null;
  deliveryAddress?: string | null;
  deliveryReference?: string | null;
  recipientDni?: string | null;
  recipientFullName?: string | null;
  recipientPhone?: string | null;
  shalomAgencyAddress?: string | null;
} | null): DeliveryFormValues {
  if (!profile) return { ...EMPTY_DELIVERY_VALUES };
  return {
    deliveryMode: profile.deliveryMode === 'SHALOM' ? 'SHALOM' : 'LIMA_COURIER',
    deliveryDistrict: normalizeLimaDistrictSelection(profile.deliveryDistrict),
    deliveryAddress: profile.deliveryAddress || '',
    deliveryReference: profile.deliveryReference || '',
    recipientDni: profile.recipientDni || '',
    recipientFullName: profile.recipientFullName || '',
    recipientPhone: profile.recipientPhone || '',
    shalomAgencyAddress: profile.shalomAgencyAddress || '',
  };
}

export function validateDeliveryValues(
  values: DeliveryFormValues,
  requireComplete: boolean,
): string | null {
  if (values.deliveryMode === 'LIMA_COURIER') {
    const district = values.deliveryDistrict.trim();
    const isCovered = LIMA_COURIER_DISTRICTS.some((d) => d === district);
    if (requireComplete && !isCovered) {
      return 'Elige uno de los 13 distritos cubiertos por nuestro motorizado en Lima (S/ 12), o cambia a envío por Shalom.';
    }
    if (district && !isCovered) {
      return 'El distrito seleccionado no está en la cobertura del motorizado (S/ 12). Usa Shalom si estás en otro distrito o provincia.';
    }
    if (requireComplete && values.deliveryAddress.trim().length < 5) {
      return 'Ingresa tu dirección exacta en Lima para programar el envío en motorizado.';
    }
    return null;
  }

  const dniDigits = values.recipientDni.replace(/\D/g, '');
  if ((requireComplete || values.recipientDni.trim()) && !/^\d{8}$/.test(dniDigits)) {
    return 'Para envío por Shalom ingresa un DNI válido de 8 dígitos.';
  }
  if (requireComplete && values.recipientFullName.trim().length < 3) {
    return 'Ingresa el nombre completo del destinatario para recoger en Shalom.';
  }
  const phoneDigits = values.recipientPhone.replace(/\D/g, '');
  if (requireComplete && phoneDigits.length < 9) {
    return 'Ingresa un celular válido (mínimo 9 dígitos) para el envío por Shalom.';
  }
  if (requireComplete && values.shalomAgencyAddress.trim().length < 5) {
    return 'Ingresa la ciudad y dirección de la agencia Shalom más cercana.';
  }
  return null;
}
