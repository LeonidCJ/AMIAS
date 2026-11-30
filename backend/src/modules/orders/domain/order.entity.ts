import { DomainException } from '../../../core/exceptions/domain.exception';

export const OrderStatus = {
  PENDING_PAYMENT: 'PENDING_PAYMENT',
  CONFIRMED: 'CONFIRMED',
  IN_CUTTING: 'IN_CUTTING',
  DTF_PRINTING: 'DTF_PRINTING',
  READY: 'READY',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED',
} as const;

export type OrderStatus = (typeof OrderStatus)[keyof typeof OrderStatus];

export interface OrderItemEntity {
  id?: string;
  productId: string;
  productName?: string;
  cutId?: string | null;
  cutName?: string | null;
  sizeId: string;
  sizeLabel?: string;
  colorId?: string | null;
  colorName?: string | null;
  quantity: number;
  unitPrice: number;
  isCustomDtf?: boolean;
  customArtUrl?: string | null;
  customPlacementJson?: Record<string, unknown> | null;
}

export class OrderEntity {
  constructor(
    public readonly id: string,
    public readonly orderNumber: string, // Immutable #ORD-XXXX format
    public readonly customerName: string,
    public readonly customerPhone: string,
    public readonly totalAmount: number,
    public readonly status: OrderStatus,
    public readonly items: OrderItemEntity[],
    public readonly createdAt: Date,
    public readonly updatedAt: Date,
    public readonly shippingCost = 0,
    public readonly deliveryMode: 'LIMA_COURIER' | 'SHALOM' = 'LIMA_COURIER',
    public readonly deliveryDistrict?: string | null,
    public readonly deliveryAddress?: string | null,
    public readonly deliveryReference?: string | null,
    public readonly recipientDni?: string | null,
    public readonly recipientFullName?: string | null,
    public readonly recipientPhone?: string | null,
    public readonly shalomAgencyAddress?: string | null,
  ) {
    if (!customerName || customerName.trim() === '') {
      throw new DomainException('El nombre del cliente es obligatorio.');
    }
    if (!customerPhone || customerPhone.trim() === '') {
      throw new DomainException('El teléfono del cliente es obligatorio.');
    }
    if (!items || items.length === 0) {
      throw new DomainException('La orden debe contener al menos una prenda/ítem.');
    }
    if (totalAmount <= 0) {
      throw new DomainException('El monto total en Soles (S/) debe ser mayor a cero.');
    }
  }
}
