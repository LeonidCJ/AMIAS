import React, { useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import { ProductionQueueMobileCard } from '../../features/production/components/ProductionQueueMobileCard';
import { ProductionQueueDesktopRow } from '../../features/production/components/ProductionQueueDesktopRow';

export interface QueueItem {
  orderId: string;
  orderNumber: string;
  orderCreatedAt: string;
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
  onAdvanceStatus: (orderId: string, currentStatus: string) => void;
  onStartProductionWithStockDeduction: (orderId: string) => void;
  onSelectCancelOrder: (order: { orderId: string; orderNumber: string }) => void;
  onViewArtPresignedUrl: (orderId: string, itemId: string) => void;
  onOpenTechnicalSheet: (item: QueueItem) => void;
  onOpenReceiptViewer: (item: QueueItem) => void;
  onExportJSON: () => void;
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
  onViewArtPresignedUrl,
  onOpenTechnicalSheet,
  onOpenReceiptViewer,
  onExportJSON,
}) => {
  const [filterView, setFilterView] = useState<'ALL' | 'PENDING' | 'DELIVERED'>('ALL');

  const sortedQueue = useMemo(() => {
    return [...queue].sort((a, b) => {
      const aFinished = a.orderStatus === 'READY' || a.orderStatus === 'COMPLETED' ? 1 : 0;
      const bFinished = b.orderStatus === 'READY' || b.orderStatus === 'COMPLETED' ? 1 : 0;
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
  const deliveredCount = useMemo(
    () => sortedQueue.filter((i) => i.orderStatus === 'READY' || i.orderStatus === 'COMPLETED').length,
    [sortedQueue],
  );

  const visibleQueue = useMemo(() => {
    if (filterView === 'PENDING') {
      return sortedQueue.filter((i) => i.orderStatus !== 'READY' && i.orderStatus !== 'COMPLETED');
    }
    if (filterView === 'DELIVERED') {
      return sortedQueue.filter((i) => i.orderStatus === 'READY' || i.orderStatus === 'COMPLETED');
    }
    return sortedQueue;
  }, [sortedQueue, filterView]);

  return (
    <div className="space-y-6 font-sans">
      <div className="border border-[#e8e8e8] p-6 lg:p-8 bg-white rounded-3xl space-y-6 shadow-sm min-h-[600px]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-[#f0f0f0] pb-4 gap-4">
          <div className="space-y-0.5">
            <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#9A7634] block">
              Cola del taller
            </span>
            <h2 className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-[#121212]">
              Producción y Registro de Ventas
            </h2>
            <p className="text-[13px] text-[#666666]">
              Pedidos priorizados por cercanía del evento (&lt; 48 h) y estado de entrega.
            </p>
          </div>

          <button
            onClick={onExportJSON}
            className="btn-dawn-secondary px-4 py-2.5 text-xs font-bold uppercase tracking-wider inline-flex items-center gap-1.5 cursor-pointer active:scale-95 transition whitespace-nowrap shrink-0 self-start sm:self-center"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Exportar Dataset (JSON)</span>
          </button>
        </div>

        <div className="bg-[#fafafa] border border-[#e8e8e8] rounded-2xl p-2.5 sm:px-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="inline-flex items-center gap-1.5 p-1 bg-white border border-[#e8e8e8] rounded-xl text-xs font-bold uppercase tracking-wider w-full sm:w-auto">
            <button
              type="button"
              onClick={() => setFilterView('ALL')}
              className={`flex-1 sm:flex-initial justify-center px-3.5 py-1.5 rounded-lg transition-colors flex items-center gap-2 cursor-pointer whitespace-nowrap ${
                filterView === 'ALL'
                  ? 'bg-[#121212] text-white shadow-xs'
                  : 'text-neutral-600 hover:text-black hover:bg-neutral-100/70'
              }`}
            >
              <span>Todos</span>
              <span
                className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono ${
                  filterView === 'ALL' ? 'bg-white text-[#121212]' : 'bg-neutral-200 text-neutral-700'
                }`}
              >
                {sortedQueue.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setFilterView('PENDING')}
              className={`flex-1 sm:flex-initial justify-center px-3.5 py-1.5 rounded-lg transition-colors flex items-center gap-2 cursor-pointer whitespace-nowrap ${
                filterView === 'PENDING'
                  ? 'bg-[#121212] text-white shadow-xs'
                  : 'text-neutral-600 hover:text-black hover:bg-neutral-100/70'
              }`}
            >
              <span>Pendientes</span>
              <span
                className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono ${
                  filterView === 'PENDING' ? 'bg-amber-300 text-[#121212]' : 'bg-amber-100 text-amber-800'
                }`}
              >
                {pendingCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setFilterView('DELIVERED')}
              className={`flex-1 sm:flex-initial justify-center px-3.5 py-1.5 rounded-lg transition-colors flex items-center gap-2 cursor-pointer whitespace-nowrap ${
                filterView === 'DELIVERED'
                  ? 'bg-[#121212] text-white shadow-xs'
                  : 'text-neutral-600 hover:text-black hover:bg-neutral-100/70'
              }`}
            >
              <span>Listos / Despacho</span>
              <span
                className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono ${
                  filterView === 'DELIVERED' ? 'bg-emerald-300 text-[#121212]' : 'bg-emerald-100 text-emerald-800'
                }`}
              >
                {deliveredCount}
              </span>
            </button>
          </div>

          <span className="text-[11px] font-mono text-neutral-500 px-1">
            Mostrando <strong className="text-[#121212]">{visibleQueue.length}</strong> de{' '}
            <strong className="text-[#121212]">{sortedQueue.length}</strong> registros
          </span>
        </div>

        {/* Mobile Cards View */}
        <div className="lg:hidden max-h-[560px] overflow-y-auto pr-2 py-1">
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
                <th className="py-3 px-3 whitespace-nowrap">Prioridad &amp; Evento</th>
                <th className="py-3 px-2.5 whitespace-nowrap">Pedido / Cliente</th>
                <th className="py-3 px-2.5 whitespace-nowrap">Prenda &amp; Silueta</th>
                <th className="py-3 px-2 text-center whitespace-nowrap">Talla</th>
                <th className="py-3 px-2 text-center whitespace-nowrap">Documentos</th>
                <th className="py-3 px-2.5 text-right whitespace-nowrap">Total / OP</th>
                <th className="py-3 px-2 text-center whitespace-nowrap">Estado</th>
                <th className="py-3 px-3 text-right whitespace-nowrap">Acción</th>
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
