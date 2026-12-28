export type FinanceEntryTypeValue = 'INCOME' | 'EXPENSE';

export type FinanceCategoryValue =
  | 'MANUAL_SALE'
  | 'DTF_SUPPLIES'
  | 'PACKAGING'
  | 'MARKETING'
  | 'SHIPPING_COST'
  | 'WORKSHOP_OVERHEAD'
  | 'OTHER';

export type FinancePeriodKey =
  | 'today'
  | 'current_month'
  | 'previous_month'
  | 'last_30_days'
  | 'all'
  | 'custom';

export interface FinanceEntryEntity {
  id: string;
  type: FinanceEntryTypeValue;
  category: FinanceCategoryValue;
  concept: string;
  amount: number;
  paymentMethod: string;
  entryDate: Date;
  notes: string | null;
  createdByUserId: string | null;
  createdAt: Date;
}

export interface FinanceOrderItemData {
  productId: string;
  productName: string;
  cutName: string;
  sizeLabel: string;
  concertEventId: string | null;
  concertEventName: string | null;
  quantity: number;
  unitPrice: number;
  isCustomDtf: boolean;
}

export interface FinanceOrderData {
  id: string;
  orderNumber: string;
  customerName: string;
  status: string;
  totalAmount: number;
  shippingCost: number;
  deliveryMode: string;
  operationCode: string | null;
  createdAt: Date;
  items: FinanceOrderItemData[];
}

export interface FinanceBatchPurchaseData {
  id: string;
  batchNumber: string;
  supplier: string;
  notes: string | null;
  receivedAt: Date;
  totalUnits: number;
  totalCost: number;
  hasCostInfo: boolean;
  itemsCount: number;
}

export interface FinanceDateRange {
  period: FinancePeriodKey;
  from: Date | null;
  to: Date | null;
  fromIso: string | null;
  toIso: string | null;
}

export interface FinanceDashboardResult {
  range: {
    period: FinancePeriodKey;
    from: string | null;
    to: string | null;
  };
  kpis: {
    confirmedRevenue: number;
    productRevenue: number;
    shippingRevenue: number;
    confirmedOrdersCount: number;
    confirmedUnitsCount: number;
    averageTicket: number;
    pendingPaymentAmount: number;
    pendingPaymentCount: number;
    cancelledAmount: number;
    cancelledCount: number;
    manualIncomeTotal: number;
    manualIncomeCount: number;
    totalIncome: number;
    batchPurchasesTotal: number;
    batchPurchasesUnits: number;
    batchPurchasesCount: number;
    manualExpensesTotal: number;
    manualExpensesCount: number;
    totalExpenses: number;
    netBalance: number;
  };
  dailySeries: {
    date: string;
    label: string;
    income: number;
    expenses: number;
    net: number;
    ordersCount: number;
  }[];
  channelSplit: {
    catalog: { revenue: number; units: number; percentage: number };
    customDtf: { revenue: number; units: number; percentage: number };
  };
  eventBreakdown: {
    eventId: string | null;
    eventName: string;
    revenue: number;
    units: number;
    ordersCount: number;
  }[];
  topProducts: {
    productId: string;
    productName: string;
    cutName: string;
    units: number;
    revenue: number;
    isCustomDtf: boolean;
  }[];
  sizeDistribution: {
    sizeLabel: string;
    units: number;
    percentage: number;
  }[];
  expenseByCategory: {
    category: string;
    label: string;
    amount: number;
    percentage: number;
  }[];
  webSales: {
    id: string;
    orderNumber: string;
    customerName: string;
    status: string;
    totalAmount: number;
    shippingCost: number;
    productAmount: number;
    units: number;
    hasCustomDtf: boolean;
    deliveryMode: string;
    operationCode: string | null;
    createdAt: string;
  }[];
  batchPurchases: {
    id: string;
    batchNumber: string;
    supplier: string;
    notes: string | null;
    receivedAt: string;
    totalUnits: number;
    totalCost: number;
    hasCostInfo: boolean;
    itemsCount: number;
  }[];
  manualEntries: {
    id: string;
    type: FinanceEntryTypeValue;
    category: FinanceCategoryValue;
    concept: string;
    amount: number;
    paymentMethod: string;
    entryDate: string;
    notes: string | null;
    createdAt: string;
  }[];
}
