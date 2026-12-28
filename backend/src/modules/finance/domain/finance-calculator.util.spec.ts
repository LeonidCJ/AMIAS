import {
  buildFinanceCsv,
  calculateFinanceDashboard,
  resolvePeruDateRange,
} from './finance-calculator.util';
import {
  FinanceBatchPurchaseData,
  FinanceEntryEntity,
  FinanceOrderData,
} from './finance-entry.entity';

describe('finance-calculator.util', () => {
  const sampleOrders: FinanceOrderData[] = [
    {
      id: 'ord-1',
      orderNumber: '#ORD-1001',
      customerName: 'Ana Torres',
      status: 'COMPLETED',
      totalAmount: 145,
      shippingCost: 15,
      deliveryMode: 'LIMA_COURIER',
      operationCode: 'OP-111',
      createdAt: new Date('2026-12-10T16:00:00.000Z'),
      items: [
        {
          productId: 'p-1',
          productName: 'Polo Boxy Coldplay',
          cutName: 'Boxy Fit',
          sizeLabel: 'M',
          concertEventId: 'evt-1',
          concertEventName: 'Coldplay Tour',
          quantity: 2,
          unitPrice: 65,
          isCustomDtf: false,
        },
      ],
    },
    {
      id: 'ord-2',
      orderNumber: '#ORD-1002',
      customerName: 'Luis Rojas',
      status: 'DTF_PRINTING',
      totalAmount: 91,
      shippingCost: 0,
      deliveryMode: 'SHALOM',
      operationCode: 'OP-222',
      createdAt: new Date('2026-12-11T18:00:00.000Z'),
      items: [
        {
          productId: 'p-dtf',
          productName: 'Personalizado DTF Boxy',
          cutName: 'Boxy Fit',
          sizeLabel: 'L',
          concertEventId: null,
          concertEventName: null,
          quantity: 1,
          unitPrice: 91,
          isCustomDtf: true,
        },
      ],
    },
    {
      id: 'ord-3',
      orderNumber: '#ORD-1003',
      customerName: 'Pendiente User',
      status: 'PENDING_PAYMENT',
      totalAmount: 80,
      shippingCost: 10,
      deliveryMode: 'LIMA_COURIER',
      operationCode: null,
      createdAt: new Date('2026-12-11T19:00:00.000Z'),
      items: [
        {
          productId: 'p-1',
          productName: 'Polo Boxy Coldplay',
          cutName: 'Boxy Fit',
          sizeLabel: 'S',
          concertEventId: 'evt-1',
          concertEventName: 'Coldplay Tour',
          quantity: 1,
          unitPrice: 70,
          isCustomDtf: false,
        },
      ],
    },
    {
      id: 'ord-4',
      orderNumber: '#ORD-1004',
      customerName: 'Cancelado User',
      status: 'CANCELLED',
      totalAmount: 65,
      shippingCost: 0,
      deliveryMode: 'LIMA_COURIER',
      operationCode: null,
      createdAt: new Date('2026-12-12T15:00:00.000Z'),
      items: [],
    },
  ];

  const sampleBatches: FinanceBatchPurchaseData[] = [
    {
      id: 'batch-1',
      batchNumber: 'LOTE-20261210-101',
      supplier: 'Hilandería Lima',
      notes: 'Reposición diciembre',
      receivedAt: new Date('2026-12-10T15:00:00.000Z'),
      totalUnits: 10,
      totalCost: 120,
      hasCostInfo: true,
      itemsCount: 2,
    },
  ];

  const sampleEntries: FinanceEntryEntity[] = [
    {
      id: 'ent-1',
      type: 'INCOME',
      category: 'MANUAL_SALE',
      concept: 'Venta en feria',
      amount: 70,
      paymentMethod: 'EFECTIVO',
      entryDate: new Date('2026-12-12T16:00:00.000Z'),
      notes: null,
      createdByUserId: 'admin-1',
      createdAt: new Date('2026-12-12T16:00:00.000Z'),
    },
    {
      id: 'ent-2',
      type: 'EXPENSE',
      category: 'DTF_SUPPLIES',
      concept: 'Rollo film DTF y tinta',
      amount: 55.5,
      paymentMethod: 'YAPE',
      entryDate: new Date('2026-12-12T17:00:00.000Z'),
      notes: 'Proveedor Gamarra',
      createdByUserId: 'admin-1',
      createdAt: new Date('2026-12-12T17:00:00.000Z'),
    },
  ];

  it('excludes PENDING_PAYMENT and CANCELLED from confirmed revenue and computes accurate net balance', () => {
    const range = resolvePeruDateRange('custom', '2026-12-10', '2026-12-12');
    const result = calculateFinanceDashboard(
      sampleOrders,
      sampleBatches,
      sampleEntries,
      range,
    );

    expect(result.kpis.confirmedRevenue).toBe(236); // 145 + 91
    expect(result.kpis.shippingRevenue).toBe(15);
    expect(result.kpis.productRevenue).toBe(221);
    expect(result.kpis.confirmedOrdersCount).toBe(2);
    expect(result.kpis.confirmedUnitsCount).toBe(3);
    expect(result.kpis.averageTicket).toBe(118);

    expect(result.kpis.pendingPaymentAmount).toBe(80);
    expect(result.kpis.pendingPaymentCount).toBe(1);
    expect(result.kpis.cancelledAmount).toBe(65);
    expect(result.kpis.cancelledCount).toBe(1);

    expect(result.kpis.manualIncomeTotal).toBe(70);
    expect(result.kpis.totalIncome).toBe(306); // 236 + 70
    expect(result.kpis.batchPurchasesTotal).toBe(120);
    expect(result.kpis.manualExpensesTotal).toBe(55.5);
    expect(result.kpis.totalExpenses).toBe(175.5);
    expect(result.kpis.netBalance).toBe(130.5); // 306 - 175.5

    expect(result.channelSplit.catalog.revenue).toBe(130);
    expect(result.channelSplit.customDtf.revenue).toBe(91);
    expect(result.sizeDistribution.map((s) => `${s.sizeLabel}:${s.units}`)).toEqual([
      'M:2',
      'L:1',
    ]);
    expect(result.dailySeries).toHaveLength(3);
  });

  it('builds valid UTF-8 BOM CSV excluding unpaid orders and formatting expenses negatively', () => {
    const csv = buildFinanceCsv(sampleOrders, sampleBatches, sampleEntries);
    expect(csv.startsWith('\uFEFFFecha,Origen,Tipo')).toBe(true);
    expect(csv).toContain('#ORD-1001');
    expect(csv).toContain('#ORD-1002');
    expect(csv).not.toContain('#ORD-1003');
    expect(csv).not.toContain('#ORD-1004');
    expect(csv).toContain('-120.00');
    expect(csv).toContain('-55.50');
    expect(csv).toContain('70.00');
  });

  it('resolves current_month range in America/Lima timezone boundaries', () => {
    const range = resolvePeruDateRange(
      'current_month',
      undefined,
      undefined,
      new Date('2026-12-28T15:00:00.000Z'),
    );
    expect(range.fromIso).toBe('2026-12-01');
    expect(range.toIso).toBe('2026-12-28');
  });
});
