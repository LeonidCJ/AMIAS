import { DeliveryMode } from '../../../lib/delivery/delivery-policy';

export interface CartItem {
  productId: string;
  productName: string;
  sizeId: string;
  sizeLabel: string;
  quantity: number;
  unitPrice: number;
  imageUrl?: string | null;
  concertName?: string;
  isCustomDtf?: boolean;
  cutId?: string;
  cutName?: string;
  grammageGsm?: number;
  zoneId?: string;
  colorId?: string;
  colorName?: string;
  customArtUrl?: string;
  customPlacement?: Record<string, unknown>;
}

export interface ConfirmedOrderSummary {
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  operationCode: string;
  totalAmount: number;
  shippingCost?: number;
  deliveryMode?: DeliveryMode;
  deliveryDestination?: string;
  items: CartItem[];
  waLink: string;
}

export type PaymentMethodTab = 'yape' | 'bcp' | 'cci';
