import { formatCurrencyPEN } from './format-currency';
import { getCachedStoreWhatsAppNumber } from './store-contact';

export interface WhatsAppOrderData {
  orderNumber: string; // e.g. #ORD-0001
  customerName: string;
  totalAmount: number;
  items: {
    productName: string;
    sizeLabel: string;
    quantity: number;
    unitPrice: number;
  }[];
  operationCode: string;
  storePhoneNumber?: string;
}

/**
 * Generates direct WhatsApp API URL with pre-filled formal order summary.
 */
export function generateWhatsAppOrderLink(data: WhatsAppOrderData): string {
  const phone = data.storePhoneNumber || getCachedStoreWhatsAppNumber();

  const lines = [
    `Hola AMIAS, soy ${data.customerName}.`,
    ``,
    `Tengo una sugerencia o reclamo respecto a mi pedido *${data.orderNumber}*:`,
    `• Operación registrada: ${data.operationCode}`,
    `• Monto: ${formatCurrencyPEN(data.totalAmount)}`,
    ``,
    `Detalle / comentario:`,
  ];

  const fullMessage = lines.join('\n');
  const encodedText = encodeURIComponent(fullMessage);
  return `https://wa.me/${phone}?text=${encodedText}`;
}

function normalizePeruPhone(rawPhone: string): string {
  const digits = (rawPhone || '').replace(/\D/g, '');
  if (!digits) return getCachedStoreWhatsAppNumber();
  if (digits.startsWith('51') && digits.length >= 11) return digits;
  if (digits.length === 9 && digits.startsWith('9')) return `51${digits}`;
  return digits;
}

export function generateRejectionWhatsAppLink(data: {
  customerName: string;
  customerPhone: string;
  orderNumber: string;
  reason: string;
}): string {
  const phone = normalizePeruPhone(data.customerPhone);
  const message = [
    `Hola ${data.customerName}, te escribimos de *AMIAS*.`,
    ``,
    `Tu pedido *${data.orderNumber}* fue observado/cancelado durante la verificación de pago:`,
    `*Motivo:* ${data.reason}`,
    ``,
    `Por favor respóndenos por este medio para regularizar tu comprobante o coordinar una solución.`,
  ].join('\n');

  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

export function generateClientSupportWhatsAppLink(data: {
  customerName: string;
  orderNumber: string;
  reason?: string | null;
  storePhoneNumber?: string;
}): string {
  const storePhone = data.storePhoneNumber || getCachedStoreWhatsAppNumber();
  const message = [
    `Hola AMIAS, soy ${data.customerName}.`,
    `Quisiera regularizar mi pedido *${data.orderNumber}* que figura como observado/cancelado.`,
    data.reason ? `*Observación registrada:* ${data.reason}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  return `https://wa.me/${storePhone}?text=${encodeURIComponent(message)}`;
}
