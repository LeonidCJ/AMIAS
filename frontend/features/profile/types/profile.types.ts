export interface UserProfileData {
  id: string | null;
  customerName: string;
  alias?: string;
  customerPhone: string;
  email: string;
  preferredCut: { id: string; name: string; grammageGsm: number } | null;
  preferredSize: { id: string; label: string; chestCm: number; lengthCm: number; shoulderCm: number } | null;
  deliveryMode?: 'LIMA_COURIER' | 'SHALOM';
  deliveryAddress: string;
  deliveryDistrict: string;
  deliveryReference: string;
  recipientDni?: string;
  recipientFullName?: string;
  recipientPhone?: string;
  shalomAgencyAddress?: string;
}

export interface ActiveOrderData {
  id: string;
  orderNumber: string;
  status: string;
  totalAmount: number;
  shippingCost?: number;
  deliveryMode?: string;
  deliveryDistrict?: string;
  deliveryAddress?: string;
  shalomAgencyAddress?: string;
  customerPhone?: string;
  cancellationReason?: string | null;
  cancelledAt?: string | null;
  readyAt?: string | null;
  estimatedDeliveryAt?: string | null;
  updatedAt?: string | null;
  createdAt: string;
  items: {
    productName: string;
    concertEventName?: string | null;
    eventVenue?: string | null;
    eventDate?: string | null;
    cutName: string;
    grammageGsm: number;
    colorName?: string | null;
    sizeLabel: string;
    quantity: number;
    unitPrice: number;
    isCustomDtf?: boolean;
  }[];
  hasCustomDtf?: boolean;
  isCatalogDirect?: boolean;
}

export type ProfileTabKey = 'orders' | 'sizing' | 'personal' | 'address';
