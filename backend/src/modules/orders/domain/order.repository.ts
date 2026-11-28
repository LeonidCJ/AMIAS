import { OrderEntity, OrderStatus } from './order.entity';

export const ORDER_REPOSITORY = 'ORDER_REPOSITORY';

export interface ResolvedOrderItemData {
  productId: string;
  sizeId: string;
  colorId?: string | null;
  quantity: number;
  unitPrice: number;
  customArtUrl?: string | null;
  customPlacementJson?: Record<string, unknown> | null;
}

export interface ResolvedCatalogOrderItems {
  totalAmount: number;
  itemsData: ResolvedOrderItemData[];
}

export interface CustomerPreferencesUpdateInput {
  customerName?: string;
  alias?: string;
  customerPhone?: string;
  preferredCutId?: string;
  preferredSizeId?: string;
  deliveryAddress?: string;
  deliveryDistrict?: string;
  deliveryReference?: string;
}

export interface OrderRepository {
  save(orderData: {
    customerName: string;
    customerPhone: string;
    totalAmount: number;
    userId?: string;
    items: ResolvedOrderItemData[];
  }): Promise<OrderEntity>;
  findById(id: string): Promise<OrderEntity | null>;
  findByOrderNumber(orderNumber: string): Promise<OrderEntity | null>;
  resolveOrderItemsAndCalculateTotal(
    items: {
      productId?: string;
      sizeId: string;
      quantity: number;
      isCustomDtf?: boolean;
      cutId?: string;
      zoneId?: string;
      colorId?: string;
      customArtUrl?: string;
      customPlacement?: Record<string, unknown>;
    }[],
  ): Promise<ResolvedCatalogOrderItems>;
  findActiveManufacturingOrdersForQueue(): Promise<any[]>;
  updateOrderStatus(orderId: string, status: OrderStatus, reason?: string): Promise<any>;
  startProductionWithStockDeduction(orderId: string): Promise<any>;
  findOrderItemWithProductAndOrder(itemId: string): Promise<any | null>;
  findCustomerProfileAndOrders(identifier: string): Promise<{
    user: any | null;
    orders: any[];
    phoneFilter: string;
  }>;
  updateCustomerPreferences(
    identifier: string,
    dto: CustomerPreferencesUpdateInput,
  ): Promise<any | null>;
}
