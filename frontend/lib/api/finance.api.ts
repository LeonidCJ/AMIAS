import { API_BASE, apiRequest } from './http-client';

export type FinancePeriodKey =
  | 'today'
  | 'current_month'
  | 'previous_month'
  | 'last_30_days'
  | 'all'
  | 'custom';

export type FinanceEntryType = 'INCOME' | 'EXPENSE';

export type FinanceCategory =
  | 'MANUAL_SALE'
  | 'DTF_SUPPLIES'
  | 'PACKAGING'
  | 'MARKETING'
  | 'SHIPPING_COST'
  | 'WORKSHOP_OVERHEAD'
  | 'OTHER';

export interface FinanceDashboardData {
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
    type: FinanceEntryType;
    category: FinanceCategory;
    concept: string;
    amount: number;
    paymentMethod: string;
    entryDate: string;
    notes: string | null;
    createdAt: string;
  }[];
}

export interface FinanceQueryParams {
  period?: FinancePeriodKey;
  from?: string;
  to?: string;
}

export interface CreateFinanceEntryPayload {
  type: FinanceEntryType;
  category?: FinanceCategory;
  concept: string;
  amount: number;
  paymentMethod?: string;
  entryDate?: string;
  notes?: string;
}

function buildQueryString(params: FinanceQueryParams): string {
  const qs = new URLSearchParams();
  if (params.period) qs.set('period', params.period);
  if (params.period === 'custom') {
    if (params.from) qs.set('from', params.from);
    if (params.to) qs.set('to', params.to);
  }
  const str = qs.toString();
  return str ? `?${str}` : '';
}

export const financeApi = {
  getSummary(params: FinanceQueryParams, token: string) {
    return apiRequest<FinanceDashboardData>(
      `/finance/summary${buildQueryString(params)}`,
      {
        token,
        defaultErrorMessage: 'No se pudo cargar el resumen financiero.',
      },
    );
  },

  createEntry(payload: CreateFinanceEntryPayload, token: string) {
    return apiRequest<{ message: string; entry: FinanceDashboardData['manualEntries'][number] }>(
      '/finance/entries',
      {
        method: 'POST',
        body: payload,
        token,
        defaultErrorMessage: 'No se pudo registrar el movimiento financiero.',
      },
    );
  },

  deleteEntry(id: string, token: string) {
    return apiRequest<{ message: string; deletedId: string }>(
      `/finance/entries/${encodeURIComponent(id)}`,
      {
        method: 'DELETE',
        token,
        defaultErrorMessage: 'No se pudo eliminar el movimiento financiero.',
      },
    );
  },

  async downloadCsv(params: FinanceQueryParams, token: string): Promise<void> {
    if (typeof window === 'undefined') return;
    const url = `${API_BASE}/finance/export.csv${buildQueryString(params)}`;
    const res = await fetch(url, {
      method: 'GET',
      credentials: 'include',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    if (!res.ok) {
      throw new Error('No se pudo exportar el archivo CSV financiero.');
    }
    const blob = await res.blob();
    const disposition = res.headers.get('Content-Disposition') || '';
    const match = /filename="?([^";]+)"?/i.exec(disposition);
    const filename = match?.[1] || 'amias_finanzas.csv';
    const objectUrl = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = objectUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(objectUrl);
  },
};
