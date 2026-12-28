import {
  FinanceBatchPurchaseData,
  FinanceCategoryValue,
  FinanceDashboardResult,
  FinanceDateRange,
  FinanceEntryEntity,
  FinanceOrderData,
  FinancePeriodKey,
} from './finance-entry.entity';

const PERU_OFFSET_MS = -5 * 60 * 60 * 1000;

export const PAID_ORDER_STATUSES = new Set([
  'CONFIRMED',
  'IN_CUTTING',
  'DTF_PRINTING',
  'READY',
  'COMPLETED',
]);

export const FINANCE_CATEGORY_LABELS: Record<string, string> = {
  MANUAL_SALE: 'Venta presencial / directa',
  DTF_SUPPLIES: 'Insumos DTF (film, tintas, polvo)',
  PACKAGING: 'Empaque y bolsas',
  MARKETING: 'Publicidad / Redes',
  SHIPPING_COST: 'Movilidad y envíos',
  WORKSHOP_OVERHEAD: 'Operación de taller',
  INVENTORY_BATCHES: 'Compra de lotes de telas/polos',
  OTHER: 'Otros gastos',
};

export function roundMoney(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function toPeruDateKey(date: Date): string {
  const shifted = new Date(date.getTime() + PERU_OFFSET_MS);
  const y = shifted.getUTCFullYear();
  const m = String(shifted.getUTCMonth() + 1).padStart(2, '0');
  const d = String(shifted.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function peruDayStartUtc(year: number, monthIndex: number, day: number): Date {
  // 00:00:00 America/Lima = 05:00:00 UTC
  return new Date(Date.UTC(year, monthIndex, day, 5, 0, 0, 0));
}

function peruDayEndUtc(year: number, monthIndex: number, day: number): Date {
  // 23:59:59.999 America/Lima = next day 04:59:59.999 UTC
  return new Date(Date.UTC(year, monthIndex, day + 1, 4, 59, 59, 999));
}

function parseIsoDateToPeruBounds(iso: string, isEnd: boolean): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const monthIdx = Number(match[2]) - 1;
  const day = Number(match[3]);
  if (monthIdx < 0 || monthIdx > 11 || day < 1 || day > 31) return null;
  return isEnd ? peruDayEndUtc(year, monthIdx, day) : peruDayStartUtc(year, monthIdx, day);
}

export function resolvePeruDateRange(
  period: FinancePeriodKey = 'current_month',
  fromParam?: string,
  toParam?: string,
  now: Date = new Date(),
): FinanceDateRange {
  const shiftedNow = new Date(now.getTime() + PERU_OFFSET_MS);
  const y = shiftedNow.getUTCFullYear();
  const m = shiftedNow.getUTCMonth();
  const d = shiftedNow.getUTCDate();

  if (period === 'all') {
    return { period: 'all', from: null, to: null, fromIso: null, toIso: null };
  }

  if (period === 'custom') {
    const from = fromParam ? parseIsoDateToPeruBounds(fromParam, false) : null;
    const to = toParam ? parseIsoDateToPeruBounds(toParam, true) : null;
    return {
      period: 'custom',
      from,
      to,
      fromIso: from ? toPeruDateKey(from) : null,
      toIso: to ? toPeruDateKey(to) : null,
    };
  }

  if (period === 'today') {
    const from = peruDayStartUtc(y, m, d);
    const to = peruDayEndUtc(y, m, d);
    return { period, from, to, fromIso: toPeruDateKey(from), toIso: toPeruDateKey(to) };
  }

  if (period === 'previous_month') {
    const prevDate = new Date(Date.UTC(y, m - 1, 1));
    const py = prevDate.getUTCFullYear();
    const pm = prevDate.getUTCMonth();
    const lastDay = new Date(Date.UTC(py, pm + 1, 0)).getUTCDate();
    const from = peruDayStartUtc(py, pm, 1);
    const to = peruDayEndUtc(py, pm, lastDay);
    return { period, from, to, fromIso: toPeruDateKey(from), toIso: toPeruDateKey(to) };
  }

  if (period === 'last_30_days') {
    const startRef = new Date(Date.UTC(y, m, d - 29));
    const from = peruDayStartUtc(
      startRef.getUTCFullYear(),
      startRef.getUTCMonth(),
      startRef.getUTCDate(),
    );
    const to = peruDayEndUtc(y, m, d);
    return { period, from, to, fromIso: toPeruDateKey(from), toIso: toPeruDateKey(to) };
  }

  // Default: current_month
  const from = peruDayStartUtc(y, m, 1);
  const to = peruDayEndUtc(y, m, d);
  return {
    period: 'current_month',
    from,
    to,
    fromIso: toPeruDateKey(from),
    toIso: toPeruDateKey(to),
  };
}

function formatShortDayLabel(dateKey: string): string {
  const parts = dateKey.split('-');
  if (parts.length !== 3) return dateKey;
  return `${parts[2]}/${parts[1]}`;
}

export function calculateFinanceDashboard(
  orders: FinanceOrderData[],
  batches: FinanceBatchPurchaseData[],
  entries: FinanceEntryEntity[],
  range: FinanceDateRange,
): FinanceDashboardResult {
  let confirmedRevenue = 0;
  let shippingRevenue = 0;
  let confirmedOrdersCount = 0;
  let confirmedUnitsCount = 0;

  let pendingPaymentAmount = 0;
  let pendingPaymentCount = 0;
  let cancelledAmount = 0;
  let cancelledCount = 0;

  let catalogRevenue = 0;
  let catalogUnits = 0;
  let customDtfRevenue = 0;
  let customDtfUnits = 0;

  const eventMap = new Map<
    string,
    { eventId: string | null; eventName: string; revenue: number; units: number; orderIds: Set<string> }
  >();
  const productMap = new Map<
    string,
    { productId: string; productName: string; cutName: string; units: number; revenue: number; isCustomDtf: boolean }
  >();
  const sizeMap = new Map<string, number>();
  const dailyMap = new Map<
    string,
    { date: string; income: number; expenses: number; ordersCount: number }
  >();

  const ensureDay = (dateKey: string) => {
    let bucket = dailyMap.get(dateKey);
    if (!bucket) {
      bucket = { date: dateKey, income: 0, expenses: 0, ordersCount: 0 };
      dailyMap.set(dateKey, bucket);
    }
    return bucket;
  };

  // Pre-seed continuous days when range is <= 31 days
  if (range.from && range.to) {
    const diffDays = Math.floor((range.to.getTime() - range.from.getTime()) / (24 * 60 * 60 * 1000));
    if (diffDays >= 0 && diffDays <= 31) {
      for (let i = 0; i <= diffDays; i++) {
        const dt = new Date(range.from.getTime() + i * 24 * 60 * 60 * 1000);
        ensureDay(toPeruDateKey(dt));
      }
    }
  }

  const webSales: FinanceDashboardResult['webSales'] = [];

  for (const order of orders) {
    const orderTotal = roundMoney(Number(order.totalAmount || 0));
    const orderShipping = roundMoney(Number(order.shippingCost || 0));
    const orderProductAmount = roundMoney(Math.max(0, orderTotal - orderShipping));
    const orderUnits = order.items.reduce((acc, item) => acc + Number(item.quantity || 0), 0);
    const hasCustomDtf = order.items.some((item) => item.isCustomDtf);

    webSales.push({
      id: order.id,
      orderNumber: order.orderNumber,
      customerName: order.customerName,
      status: order.status,
      totalAmount: orderTotal,
      shippingCost: orderShipping,
      productAmount: orderProductAmount,
      units: orderUnits,
      hasCustomDtf,
      deliveryMode: order.deliveryMode,
      operationCode: order.operationCode,
      createdAt: order.createdAt.toISOString(),
    });

    if (order.status === 'PENDING_PAYMENT') {
      pendingPaymentAmount += orderTotal;
      pendingPaymentCount += 1;
      continue;
    }

    if (order.status === 'CANCELLED') {
      cancelledAmount += orderTotal;
      cancelledCount += 1;
      continue;
    }

    if (!PAID_ORDER_STATUSES.has(order.status)) {
      continue;
    }

    confirmedRevenue += orderTotal;
    shippingRevenue += orderShipping;
    confirmedOrdersCount += 1;
    confirmedUnitsCount += orderUnits;

    const day = ensureDay(toPeruDateKey(order.createdAt));
    day.income += orderTotal;
    day.ordersCount += 1;

    for (const item of order.items) {
      const qty = Number(item.quantity || 0);
      const lineRev = roundMoney(qty * Number(item.unitPrice || 0));

      if (item.isCustomDtf) {
        customDtfRevenue += lineRev;
        customDtfUnits += qty;
      } else {
        catalogRevenue += lineRev;
        catalogUnits += qty;
      }

      const eventKey = item.concertEventId || '__GENERAL__';
      const eventName = item.concertEventName || (item.isCustomDtf ? 'Estampado DTF Personalizado' : 'Catálogo General');
      const existingEvent = eventMap.get(eventKey) || {
        eventId: item.concertEventId,
        eventName,
        revenue: 0,
        units: 0,
        orderIds: new Set<string>(),
      };
      existingEvent.revenue += lineRev;
      existingEvent.units += qty;
      existingEvent.orderIds.add(order.id);
      eventMap.set(eventKey, existingEvent);

      const prodKey = `${item.productId}::${item.isCustomDtf ? 'dtf' : 'cat'}`;
      const existingProd = productMap.get(prodKey) || {
        productId: item.productId,
        productName: item.productName,
        cutName: item.cutName,
        units: 0,
        revenue: 0,
        isCustomDtf: item.isCustomDtf,
      };
      existingProd.units += qty;
      existingProd.revenue += lineRev;
      productMap.set(prodKey, existingProd);

      if (item.sizeLabel) {
        sizeMap.set(item.sizeLabel, (sizeMap.get(item.sizeLabel) || 0) + qty);
      }
    }
  }

  let batchPurchasesTotal = 0;
  let batchPurchasesUnits = 0;
  for (const batch of batches) {
    batchPurchasesTotal += Number(batch.totalCost || 0);
    batchPurchasesUnits += Number(batch.totalUnits || 0);
    if (batch.totalCost > 0) {
      const day = ensureDay(toPeruDateKey(batch.receivedAt));
      day.expenses += Number(batch.totalCost);
    }
  }

  let manualIncomeTotal = 0;
  let manualIncomeCount = 0;
  let manualExpensesTotal = 0;
  let manualExpensesCount = 0;
  const expenseCategoryMap = new Map<string, number>();

  if (batchPurchasesTotal > 0) {
    expenseCategoryMap.set('INVENTORY_BATCHES', roundMoney(batchPurchasesTotal));
  }

  for (const entry of entries) {
    const amount = roundMoney(Number(entry.amount || 0));
    const day = ensureDay(toPeruDateKey(entry.entryDate));
    if (entry.type === 'INCOME') {
      manualIncomeTotal += amount;
      manualIncomeCount += 1;
      day.income += amount;
    } else {
      manualExpensesTotal += amount;
      manualExpensesCount += 1;
      day.expenses += amount;
      expenseCategoryMap.set(
        entry.category,
        roundMoney((expenseCategoryMap.get(entry.category) || 0) + amount),
      );
    }
  }

  const productRevenue = roundMoney(Math.max(0, confirmedRevenue - shippingRevenue));
  const totalIncome = roundMoney(confirmedRevenue + manualIncomeTotal);
  const totalExpenses = roundMoney(batchPurchasesTotal + manualExpensesTotal);
  const netBalance = roundMoney(totalIncome - totalExpenses);
  const averageTicket =
    confirmedOrdersCount > 0 ? roundMoney(confirmedRevenue / confirmedOrdersCount) : 0;

  const totalChannelRevenue = catalogRevenue + customDtfRevenue;
  const catalogPct =
    totalChannelRevenue > 0 ? Math.round((catalogRevenue / totalChannelRevenue) * 100) : 0;
  const customDtfPct = totalChannelRevenue > 0 ? 100 - catalogPct : 0;

  const dailySeries = Array.from(dailyMap.values())
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-31)
    .map((d) => ({
      date: d.date,
      label: formatShortDayLabel(d.date),
      income: roundMoney(d.income),
      expenses: roundMoney(d.expenses),
      net: roundMoney(d.income - d.expenses),
      ordersCount: d.ordersCount,
    }));

  const eventBreakdown = Array.from(eventMap.values())
    .map((e) => ({
      eventId: e.eventId,
      eventName: e.eventName,
      revenue: roundMoney(e.revenue),
      units: e.units,
      ordersCount: e.orderIds.size,
    }))
    .sort((a, b) => b.revenue - a.revenue);

  const topProducts = Array.from(productMap.values())
    .map((p) => ({
      ...p,
      revenue: roundMoney(p.revenue),
    }))
    .sort((a, b) => b.units - a.units || b.revenue - a.revenue)
    .slice(0, 8);

  const sizeOrder = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
  const totalSizesSold = Array.from(sizeMap.values()).reduce((a, b) => a + b, 0);
  const sizeDistribution = Array.from(sizeMap.entries())
    .map(([sizeLabel, units]) => ({
      sizeLabel,
      units,
      percentage: totalSizesSold > 0 ? Math.round((units / totalSizesSold) * 100) : 0,
    }))
    .sort((a, b) => {
      const ia = sizeOrder.indexOf(a.sizeLabel.toUpperCase());
      const ib = sizeOrder.indexOf(b.sizeLabel.toUpperCase());
      if (ia !== -1 && ib !== -1) return ia - ib;
      if (ia !== -1) return -1;
      if (ib !== -1) return 1;
      return b.units - a.units;
    });

  const expenseByCategory = Array.from(expenseCategoryMap.entries())
    .map(([category, amount]) => ({
      category,
      label: FINANCE_CATEGORY_LABELS[category] || category,
      amount: roundMoney(amount),
      percentage: totalExpenses > 0 ? Math.round((amount / totalExpenses) * 100) : 0,
    }))
    .sort((a, b) => b.amount - a.amount);

  return {
    range: {
      period: range.period,
      from: range.fromIso,
      to: range.toIso,
    },
    kpis: {
      confirmedRevenue: roundMoney(confirmedRevenue),
      productRevenue,
      shippingRevenue: roundMoney(shippingRevenue),
      confirmedOrdersCount,
      confirmedUnitsCount,
      averageTicket,
      pendingPaymentAmount: roundMoney(pendingPaymentAmount),
      pendingPaymentCount,
      cancelledAmount: roundMoney(cancelledAmount),
      cancelledCount,
      manualIncomeTotal: roundMoney(manualIncomeTotal),
      manualIncomeCount,
      totalIncome,
      batchPurchasesTotal: roundMoney(batchPurchasesTotal),
      batchPurchasesUnits,
      batchPurchasesCount: batches.length,
      manualExpensesTotal: roundMoney(manualExpensesTotal),
      manualExpensesCount,
      totalExpenses,
      netBalance,
    },
    dailySeries,
    channelSplit: {
      catalog: {
        revenue: roundMoney(catalogRevenue),
        units: catalogUnits,
        percentage: catalogPct,
      },
      customDtf: {
        revenue: roundMoney(customDtfRevenue),
        units: customDtfUnits,
        percentage: customDtfPct,
      },
    },
    eventBreakdown,
    topProducts,
    sizeDistribution,
    expenseByCategory,
    webSales,
    batchPurchases: batches.map((b) => ({
      id: b.id,
      batchNumber: b.batchNumber,
      supplier: b.supplier,
      notes: b.notes,
      receivedAt: b.receivedAt.toISOString(),
      totalUnits: b.totalUnits,
      totalCost: roundMoney(b.totalCost),
      hasCostInfo: b.hasCostInfo,
      itemsCount: b.itemsCount,
    })),
    manualEntries: entries.map((e) => ({
      id: e.id,
      type: e.type,
      category: e.category as FinanceCategoryValue,
      concept: e.concept,
      amount: roundMoney(e.amount),
      paymentMethod: e.paymentMethod,
      entryDate: e.entryDate.toISOString(),
      notes: e.notes,
      createdAt: e.createdAt.toISOString(),
    })),
  };
}

function escapeCsvCell(value: string | number | null | undefined): string {
  const str = value == null ? '' : String(value);
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function buildFinanceCsv(
  orders: FinanceOrderData[],
  batches: FinanceBatchPurchaseData[],
  entries: FinanceEntryEntity[],
): string {
  const header = [
    'Fecha',
    'Origen',
    'Tipo',
    'Categoria',
    'Concepto',
    'Referencia',
    'MetodoPago',
    'Estado',
    'MontoPEN',
  ];

  const rows: (string | number)[][] = [];

  for (const order of orders) {
    if (!PAID_ORDER_STATUSES.has(order.status)) continue;
    rows.push([
      toPeruDateKey(order.createdAt),
      'WEB_ORDER',
      'INGRESO',
      order.items.some((i) => i.isCustomDtf) ? 'VENTA_DTF' : 'VENTA_CATALOGO',
      `Pedido ${order.orderNumber} - ${order.customerName}`,
      order.operationCode || order.orderNumber,
      'YAPE',
      order.status,
      roundMoney(order.totalAmount).toFixed(2),
    ]);
  }

  for (const batch of batches) {
    if (batch.totalCost <= 0) continue;
    rows.push([
      toPeruDateKey(batch.receivedAt),
      'INVENTORY_BATCH',
      'EGRESO',
      'INVENTORY_BATCHES',
      `Lote ${batch.batchNumber} (${batch.supplier} - ${batch.totalUnits} und)`,
      batch.batchNumber,
      'TRANSFERENCIA',
      'REGISTRADO',
      (-roundMoney(batch.totalCost)).toFixed(2),
    ]);
  }

  for (const entry of entries) {
    const signed = entry.type === 'INCOME' ? roundMoney(entry.amount) : -roundMoney(entry.amount);
    rows.push([
      toPeruDateKey(entry.entryDate),
      'MANUAL_ENTRY',
      entry.type === 'INCOME' ? 'INGRESO' : 'EGRESO',
      entry.category,
      entry.concept,
      entry.notes || '',
      entry.paymentMethod,
      'REGISTRADO',
      signed.toFixed(2),
    ]);
  }

  rows.sort((a, b) => String(b[0]).localeCompare(String(a[0])));

  const csvLines = [header, ...rows].map((row) => row.map(escapeCsvCell).join(','));
  return `\uFEFF${csvLines.join('\r\n')}`;
}
