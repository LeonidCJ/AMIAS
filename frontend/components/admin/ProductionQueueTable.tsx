import React, { useMemo, useState } from 'react';
import { Download, Trash2 } from 'lucide-react';
import { ProductionQueueMobileCard } from '../../features/production/components/ProductionQueueMobileCard';
import { ProductionQueueDesktopRow } from '../../features/production/components/ProductionQueueDesktopRow';

export interface QueueItem {
  orderId: string;
  orderNumber: string;
  orderCreatedAt: string;
  orderUpdatedAt?: string | null;
  readyAt?: string | null;
  estimatedDeliveryAt?: string | null;
  customerName: string;
  customerPhone: string;
  isCatalogDirect?: boolean;
  hasCustomDtf?: boolean;
  orderStatus: 'CONFIRMED' | 'IN_CUTTING' | 'DTF_PRINTING' | 'READY' | 'COMPLETED' | 'CANCELLED' | string;
  shippingCost?: number;
  deliveryMode?: 'LIMA_COURIER' | 'SHALOM' | string;
  deliveryDistrict?: string | null;
  deliveryAddress?: string | null;
  deliveryReference?: string | null;
  recipientDni?: string | null;
  recipientFullName?: string | null;
  recipientPhone?: string | null;
  shalomAgencyAddress?: string | null;
  itemId: string;
  productId: string;
  productName: string;
  concertEventName: string;
  eventVenue: string;
  eventDate: string | null;
  hasConcertEvent?: boolean;
  isPostEvent?: boolean;
  daysRemaining: number | null;
  isUrgent?: boolean;
  cutName: string;
  grammageGsm: number;
  colorName?: string | null;
  colorHex?: string | null;
  hasCustomArt?: boolean;
  sizeLabel: string;
  chestCm?: number;
  lengthCm?: number;
  shoulderCm?: number;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  receiptOperationCode?: string;
  receiptFileHash?: string;
  receiptUrl?: string;
  receiptCreatedAt?: string;
}

export interface ProductionQueueTableProps {
  queue: QueueItem[];
  updatingOrderId: string | null;
  onAdvanceStatus: (orderId: string, currentStatus: string, isCatalogDirect?: boolean) => void;
  onStartProductionWithStockDeduction: (orderId: string) => void;
  onSelectCancelOrder: (order: { orderId: string; orderNumber: string }) => void;
  onSelectDeleteOrder?: (order: { orderId: string; orderNumber: string }) => void;
  onOpenCleanupModal?: () => void;
  onViewArtPresignedUrl: (orderId: string, itemId: string) => void;
  onOpenTechnicalSheet: (item: QueueItem) => void;
  onOpenReceiptViewer: (item: QueueItem) => void;
  onExportJSON?: () => void;
}

const STATUS_PRIORITY_WEIGHT: Record<string, number> = {
  CONFIRMED: 1,
  IN_CUTTING: 2,
  DTF_PRINTING: 3,
  READY: 4,
  COMPLETED: 5,
};

export const ProductionQueueTable: React.FC<ProductionQueueTableProps> = ({
  queue,
  updatingOrderId,
  onAdvanceStatus,
  onStartProductionWithStockDeduction,
  onSelectCancelOrder,
  onSelectDeleteOrder,
  onOpenCleanupModal,
  onViewArtPresignedUrl,
  onOpenTechnicalSheet,
  onOpenReceiptViewer,
  onExportJSON,
}) => {
  const [filterView, setFilterView] = useState<'ALL' | 'PENDING' | 'READY' | 'DELIVERED'>('ALL');

  const sortedQueue = useMemo(() => {
    return [...queue].sort((a, b) => {
      const aFinished = a.orderStatus === 'COMPLETED' ? 2 : a.orderStatus === 'READY' ? 1 : 0;
      const bFinished = b.orderStatus === 'COMPLETED' ? 2 : b.orderStatus === 'READY' ? 1 : 0;
      if (aFinished !== bFinished) return aFinished - bFinished;

      const aUpcoming = a.eventDate && !a.isPostEvent ? 0 : 1;
      const bUpcoming = b.eventDate && !b.isPostEvent ? 0 : 1;
      if (aUpcoming !== bUpcoming) return aUpcoming - bUpcoming;

      if (aUpcoming === 0 && a.eventDate && b.eventDate) {
        const dateA = new Date(a.eventDate).getTime();
        const dateB = new Date(b.eventDate).getTime();
        if (dateA !== dateB) return dateA - dateB;
      }

      const weightA = STATUS_PRIORITY_WEIGHT[a.orderStatus] ?? 99;
      const weightB = STATUS_PRIORITY_WEIGHT[b.orderStatus] ?? 99;
      if (weightA !== weightB) return weightA - weightB;

      return new Date(a.orderCreatedAt).getTime() - new Date(b.orderCreatedAt).getTime();
    });
  }, [queue]);

  const pendingCount = useMemo(
    () => sortedQueue.filter((i) => i.orderStatus !== 'READY' && i.orderStatus !== 'COMPLETED').length,
    [sortedQueue],
  );
  const readyCount = useMemo(
    () => sortedQueue.filter((i) => i.orderStatus === 'READY').length,
    [sortedQueue],
  );
  const deliveredCount = useMemo(
    () => sortedQueue.filter((i) => i.orderStatus === 'COMPLETED').length,
    [sortedQueue],
  );

  const visibleQueue = useMemo(() => {
    if (filterView === 'PENDING') return sortedQueue.filter((i) => i.orderStatus !== 'READY' && i.orderStatus !== 'COMPLETED');
    if (filterView === 'READY') return sortedQueue.filter((i) => i.orderStatus === 'READY');
    if (filterView === 'DELIVERED') return sortedQueue.filter((i) => i.orderStatus === 'COMPLETED');
    return sortedQueue;
  }, [sortedQueue, filterView]);

  const filterPills = [
    { key: 'ALL' as const, label: 'Todos', count: sortedQueue.length, badgeActive: 'bg-white text-[#121212]', badgeIdle: 'bg-neutral-200 text-neutral-700' },
    { key: 'PENDING' as const, label: 'Pendientes', count: pendingCount, badgeActive: 'bg-amber-300 text-[#121212]', badgeIdle: 'bg-amber-100 text-amber-800' },
    { key: 'READY' as const, label: 'Por Despachar', count: readyCount, badgeActive: 'bg-[#E6C987] text-[#121212]', badgeIdle: 'bg-amber-50 text-[#9A7634]' },
    { key: 'DELIVERED' as const, label: 'Despachados', count: deliveredCount, badgeActive: 'bg-emerald-300 text-[#121212]', badgeIdle: 'bg-emerald-100 text-emerald-800' },
  ];

  return (
    <div className="space-y-6 font-sans">
      <div className="border border-[#e8e8e8] p-4 sm:p-5 lg:p-6 bg-white rounded-3xl space-y-5 shadow-sm min-h-[600px]">
        <div className="flex flex-col items-center text-center sm:flex-row sm:items-center sm:text-left justify-between border-b border-[#f0f0f0] pb-4 gap-4">
          <div className="space-y-0.5">
            <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#9A7634] block">
              Cola del taller
            </span>
            <h2 className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-[#121212]">
              Producción y Registro de Ventas
            </h2>
            <p className="text-[13px] text-[#666666]">
              Pedidos priorizados por cercanía del evento (&lt; 48 h), despacho e historial entregado.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center sm:justify-end gap-2 w-full sm:w-auto">
            {onOpenCleanupModal && (
              <button
                type="button"
                onClick={onOpenCleanupModal}
                title="Eliminar pedidos entregados o cancelados para liberar base de datos y Cloudinary"
                className="px-3.5 py-2.5 rounded-full border border-red-200 bg-red-50/70 hover:bg-red-100 text-red-700 text-xs font-bold uppercase tracking-wider inline-flex items-center gap-1.5 cursor-pointer active:scale-95 transition whitespace-nowrap shrink-0"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Liberar Espacio</span>
              </button>
            )}
            {onExportJSON && (
              <button
                onClick={onExportJSON}
                className="btn-dawn-secondary px-4 py-2.5 text-xs font-bold uppercase tracking-wider inline-flex items-center gap-1.5 cursor-pointer active:scale-95 transition whitespace-nowrap shrink-0"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Exportar Dataset (JSON)</span>
              </button>
            )}
          </div>
        </div>

        <div className="bg-[#fafafa] border border-[#e8e8e8] rounded-2xl p-2.5 sm:px-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="inline-flex flex-wrap items-center gap-1.5 p-1 bg-white border border-[#e8e8e8] rounded-xl text-xs font-bold uppercase tracking-wider w-full lg:w-auto">
            {filterPills.map((pill) => {
              const active = filterView === pill.key;
              return (
                <button
                  key={pill.key}
                  type="button"
                  onClick={() => setFilterView(pill.key)}
                  className={`flex-1 sm:flex-initial justify-center px-3 py-1.5 rounded-lg transition-colors flex items-center gap-2 cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#121212] text-white shadow-xs'
                      : 'text-neutral-600 hover:text-black hover:bg-neutral-100/70'
                  }`}
                >
                  <span>{pill.label}</span>
                  <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono ${active ? pill.badgeActive : pill.badgeIdle}`}>
                    {pill.count}
                  </span>
                </button>
              );
            })}
          </div>

          <span className="text-[11px] font-mono text-neutral-500 px-1 text-center lg:text-right">
            Mostrando <strong className="text-[#121212]">{visibleQueue.length}</strong> de{' '}
            <strong className="text-[#121212]">{sortedQueue.length}</strong> registros
          </span>
        </div>

        {/* Mobile Cards View */}
        <div className="lg:hidden max-h-[560px] overflow-y-auto pr-0 sm:pr-2 py-1">
          <div className="grid grid-cols-1 gap-4">
          {visibleQueue.length === 0 ? (
            <p className="p-8 text-center text-xs text-neutral-400 border border-dashed border-neutral-200 rounded-2xl">
              No hay prendas que coincidan con el filtro seleccionado.
            </p>
          ) : (
            visibleQueue.map((item, idx) => (
              <ProductionQueueMobileCard
                key={item.itemId || idx}
                item={item}
                updatingOrderId={updatingOrderId}
                onAdvanceStatus={onAdvanceStatus}
                onStartProductionWithStockDeduction={onStartProductionWithStockDeduction}
                onSelectCancelOrder={onSelectCancelOrder}
                onSelectDeleteOrder={onSelectDeleteOrder}
                onViewArtPresignedUrl={onViewArtPresignedUrl}
                onOpenTechnicalSheet={onOpenTechnicalSheet}
                onOpenReceiptViewer={onOpenReceiptViewer}
              />
            ))
          )}
          </div>
        </div>

        {/* Desktop Table View */}
        <div className="hidden lg:block border border-[#e8e8e8] rounded-2xl overflow-hidden shadow-xs bg-white">
          <div className="max-h-[540px] overflow-y-auto overflow-x-auto">
            <table className="w-full text-left text-xs font-sans border-collapse">
              <thead className="bg-[#121212] text-white text-[10px] uppercase tracking-wider font-bold sticky top-0 z-10">
              <tr>
                <th className="py-3 pl-4 pr-2.5 whitespace-nowrap">Prioridad &amp; Evento</th>
                <th className="py-3 px-2.5 whitespace-nowrap">Pedido / Cliente</th>
                <th className="py-3 px-2.5 whitespace-nowrap">Prenda &amp; Silueta</th>
                <th className="py-3 px-2 text-center whitespace-nowrap">Talla</th>
                <th className="py-3 px-2 text-center whitespace-nowrap">Documentos</th>
                <th className="py-3 px-2 text-right whitespace-nowrap">Total / OP</th>
                <th className="py-3 px-2 text-center whitespace-nowrap">Estado</th>
                <th className="py-3 pl-2.5 pr-4 text-right whitespace-nowrap">Acción</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[#f0f0f0] text-neutral-800 bg-white">
              {visibleQueue.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-neutral-400">
                    No hay prendas que coincidan con el filtro seleccionado.
                  </td>
                </tr>
              ) : (
                visibleQueue.map((item, idx) => (
                  <ProductionQueueDesktopRow
                    key={item.itemId || idx}
                    item={item}
                    updatingOrderId={updatingOrderId}
                    onAdvanceStatus={onAdvanceStatus}
                    onStartProductionWithStockDeduction={onStartProductionWithStockDeduction}
                    onSelectCancelOrder={onSelectCancelOrder}
                    onSelectDeleteOrder={onSelectDeleteOrder}
                    onViewArtPresignedUrl={onViewArtPresignedUrl}
                    onOpenTechnicalSheet={onOpenTechnicalSheet}
                    onOpenReceiptViewer={onOpenReceiptViewer}
                  />
                ))
              )}
            </tbody>
          </table>
          </div>
        </div>
      </div>
    </div>
  );
};
