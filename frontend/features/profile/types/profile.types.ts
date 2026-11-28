export interface UserProfileData {
  id: string | null;
  customerName: string;
  alias?: string;
  customerPhone: string;
  email: string;
  preferredCut: { id: string; name: string; grammageGsm: number } | null;
  preferredSize: { id: string; label: string; chestCm: number; lengthCm: number; shoulderCm: number } | null;
  deliveryAddress: string;
  deliveryDistrict: string;
  deliveryReference: string;
}

export interface ActiveOrderData {
  id: string;
  orderNumber: string;
  status: string;
  totalAmount: number;
  customerPhone?: string;
  cancellationReason?: string | null;
  cancelledAt?: string | null;
  createdAt: string;
  items: {
    productName: string;
    concertEventName: string;
    eventVenue: string;
    eventDate: string;
    cutName: string;
    grammageGsm: number;
    sizeLabel: string;
    quantity: number;
    unitPrice: number;
  }[];
}

export type ProfileTabKey = 'orders' | 'sizing' | 'personal' | 'address';
