import React from 'react';
import {
  Clock,
  CheckCircle2,
  ArrowRight,
  Eye,
  Scissors,
  AlertTriangle,
  XCircle,
  Printer,
  Receipt,
  Truck,
} from 'lucide-react';
import { formatCurrencyPEN } from '../../../lib/utils/format-currency';
import { QueueItem } from '../../../components/admin/ProductionQueueTable';

interface ProductionQueueMobileCardProps {
  item: QueueItem;
  updatingOrderId: string | null;
  onAdvanceStatus: (orderId: string, currentStatus: string, isCatalogDirect?: boolean) => void;
  onStartProductionWithStockDeduction: (orderId: string) => void;
  onSelectCancelOrder: (order: { orderId: string; orderNumber: string }) => void;
  onViewArtPresignedUrl: (orderId: string, itemId: string) => void;
  onOpenTechnicalSheet: (item: QueueItem) => void;
  onOpenReceiptViewer: (item: QueueItem) => void;
}

export const ProductionQueueMobileCard: React.FC<ProductionQueueMobileCardProps> = ({
  item,
  updatingOrderId,
  onAdvanceStatus,
  onStartProductionWithStockDeduction,
  onSelectCancelOrder,
  onViewArtPresignedUrl,
  onOpenTechnicalSheet,
  onOpenReceiptViewer,
}) => {
  const isReadyForDispatch = item.orderStatus === 'READY';
  const isCompleted = item.orderStatus === 'COMPLETED';
  const days = item.daysRemaining;
  const isPostEvent = Boolean(item.isPostEvent || (days !== null && days < 0));
  const hasEvent = item.hasConcertEvent ?? Boolean(item.eventDate);
  const isUrgent =
    !isReadyForDispatch &&
    !isCompleted &&
    Boolean(item.isUrgent || (days !== null && days <= 2 && days >= 0));

  return (
    <div
      className={`p-5 border rounded-2xl space-y-4 shadow-xs ${
        isCompleted
          ? 'border-[#e8e8e8] bg-neutral-50/60 opacity-85'
          : 'border-[#e8e8e8] bg-[#fafafa]'
      }`}
    >
      {/* Top Badges */}
      <div className="flex items-center justify-between gap-2">
        {isCompleted ? (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider bg-emerald-50 text-emerald-700 border border-emerald-200">
            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
            <span>En Camino / Entregado</span>
          </span>
        ) : isReadyForDispatch ? (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider bg-amber-50 text-[#9A7634] border border-[#C9A45C]/60">
            <Truck className="w-3 h-3 text-[#9A7634]" />
            <span>Listo · Por Despachar</span>
          </span>
        ) : isUrgent ? (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider bg-red-100 text-red-800 border border-red-300 animate-pulse">
            <AlertTriangle className="w-3 h-3 text-red-600" />
            <span>URGENTE &lt; 48H</span>
          </span>
        ) : !hasEvent ? (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider bg-[#fafafa] text-[#9A7634] border border-[#C9A45C]/50">
            <Clock className="w-3 h-3 text-[#9A7634]" />
            <span>Colección Estudio</span>
          </span>
        ) : isPostEvent ? (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider bg-neutral-100 text-neutral-600 border border-neutral-200">
            <Clock className="w-3 h-3 text-neutral-500" />
            <span>Post-show · Stock</span>
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider bg-neutral-100 text-neutral-700 border border-neutral-200">
            <Clock className="w-3 h-3 text-neutral-500" />
            <span>{days === 0 ? 'Hoy es el show' : `En ${days} días`}</span>
          </span>
        )}

        <span
          className={`px-2.5 py-0.5 rounded-full text-[9px] font-extrabold uppercase tracking-wider ${
            item.orderStatus === 'CONFIRMED'
              ? 'bg-amber-100 text-amber-900 border border-amber-300'
              : item.orderStatus === 'IN_CUTTING'
              ? 'bg-blue-100 text-blue-900 border border-blue-300'
              : item.orderStatus === 'DTF_PRINTING'
              ? 'bg-purple-100 text-purple-900 border border-purple-300'
              : 'bg-emerald-100 text-emerald-900 border border-emerald-300'
          }`}
        >
          {item.orderStatus === 'CONFIRMED'
            ? item.isCatalogDirect
              ? '1. Catálogo · Por Preparar'
              : '1. Confirmado'
            : item.orderStatus === 'IN_CUTTING'
            ? item.isCatalogDirect
              ? 'Catálogo · En Preparación'
              : '2. En Corte'
            : item.orderStatus === 'DTF_PRINTING'
            ? item.isCatalogDirect
              ? 'Catálogo · En Preparación'
              : '3. DTF'
            : item.isCatalogDirect
            ? '2. Listo para Envío'
            : '4. Listo'}
        </span>
      </div>

      {/* Order & Concert Details */}
      <div className="space-y-1">
        <span className="font-mono font-extrabold text-sm text-[#121212] block">
          {item.orderNumber} • {item.customerName} ({item.customerPhone})
        </span>
        <strong className="text-xs font-bold text-neutral-900 block">
          {item.concertEventName} ({item.eventVenue})
        </strong>
        <span className="text-[11px] text-neutral-600 block">
          {item.productName} — {item.cutName} ({item.grammageGsm}g)
        </span>
        {item.deliveryMode === 'SHALOM' && item.shalomAgencyAddress ? (
          <span className="text-[11px] text-[#9A7634] font-medium block">
            Shalom: {item.shalomAgencyAddress} ({item.recipientFullName} · DNI {item.recipientDni})
          </span>
        ) : item.deliveryDistrict ? (
          <span className="text-[11px] text-neutral-500 block">
            Motorizado Lima: {item.deliveryDistrict}{item.deliveryAddress ? ` — ${item.deliveryAddress}` : ''}
          </span>
        ) : null}
      </div>

      {/* Size & Price */}
      <div className="flex items-center justify-between pt-2 border-t border-[#e8e8e8]">
        <div className="flex items-center gap-2">
          <span className="bg-[#121212] text-white text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-md">
            Talla {item.sizeLabel}
          </span>
          <span className="text-xs font-bold text-neutral-800">x{item.quantity} und</span>
        </div>

        <div className="text-right font-mono">
          <span className="font-extrabold text-sm text-[#121212] block">
            {formatCurrencyPEN(item.totalPrice)}
          </span>
          {item.receiptOperationCode && (
            <span className="text-[10px] text-emerald-700 font-bold block">
              OP #{item.receiptOperationCode}
            </span>
          )}
        </div>
      </div>

      {/* Mobile Actions */}
      <div className="pt-2 space-y-2">
        <div className="grid grid-cols-3 gap-2">
          <button
            onClick={() => onOpenReceiptViewer(item)}
            className="px-2.5 py-2 bg-emerald-50 hover:bg-emerald-100 text-neutral-900 border border-emerald-300 rounded-xl text-[11px] font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 transition cursor-pointer"
          >
            <Receipt className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
            <span>Voucher</span>
          </button>

          <button
            onClick={() => onViewArtPresignedUrl(item.orderId, item.itemId)}
            className="px-2.5 py-2 bg-white hover:bg-neutral-100 text-neutral-900 border border-neutral-300 rounded-xl text-[11px] font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 transition cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5 text-blue-600 shrink-0" />
            <span>{item.isCatalogDirect ? 'Imagen' : 'Arte DTF'}</span>
          </button>

          <button
            onClick={() => onOpenTechnicalSheet(item)}
            className="px-2.5 py-2 bg-amber-50 hover:bg-amber-100 text-neutral-900 border border-amber-300 rounded-xl text-[11px] font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 transition cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5 text-amber-700 shrink-0" />
            <span>Ficha</span>
          </button>
        </div>

        {item.orderStatus === 'CONFIRMED' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <button
              onClick={() => onStartProductionWithStockDeduction(item.orderId)}
              disabled={updatingOrderId === item.orderId}
              className="w-full px-3.5 py-2.5 bg-[#121212] hover:bg-neutral-800 text-white border border-[#121212] rounded-xl text-xs uppercase tracking-wider font-bold inline-flex items-center justify-center gap-1.5 transition active:scale-95 disabled:opacity-50 cursor-pointer shadow-xs"
            >
              <Scissors className="w-3.5 h-3.5 text-amber-300 shrink-0" />
              <span>{item.isCatalogDirect ? 'Validar y Preparar Envío' : 'Iniciar Confección'}</span>
            </button>

            <button
              onClick={() =>
                onSelectCancelOrder({ orderId: item.orderId, orderNumber: item.orderNumber })
              }
              title="Cancelar Pedido"
              className="w-full px-3.5 py-2.5 border border-red-200 bg-red-50/70 hover:bg-red-100 hover:border-red-300 text-red-600 rounded-xl text-xs font-bold uppercase tracking-wider inline-flex items-center justify-center gap-1.5 transition active:scale-95 cursor-pointer"
            >
              <XCircle className="w-3.5 h-3.5 shrink-0" />
              <span>Cancelar Pedido</span>
            </button>
          </div>
        ) : isReadyForDispatch ? (
          <button
            onClick={() => onAdvanceStatus(item.orderId, item.orderStatus)}
            disabled={updatingOrderId === item.orderId}
            className="w-full px-3.5 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white border border-emerald-700 rounded-xl text-xs uppercase tracking-wider font-bold inline-flex items-center justify-center gap-1.5 transition active:scale-95 disabled:opacity-50 cursor-pointer shadow-xs"
          >
            <Truck className="w-3.5 h-3.5 shrink-0" />
            <span>Despachar / En Camino</span>
          </button>
        ) : isCompleted ? (
          <div className="w-full py-2 bg-emerald-50/70 border border-emerald-200 rounded-xl text-xs font-bold text-emerald-700 flex items-center justify-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>En Camino / Entregado</span>
          </div>
        ) : (
          <div
            className={`grid gap-2 ${
              item.orderStatus === 'IN_CUTTING' ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1'
            }`}
          >
            <button
              onClick={() => onAdvanceStatus(item.orderId, item.orderStatus, item.isCatalogDirect)}
              disabled={updatingOrderId === item.orderId}
              className="w-full px-3.5 py-2.5 bg-white hover:bg-neutral-900 text-[#121212] hover:text-white border border-[#121212] rounded-xl text-xs uppercase tracking-wider font-bold inline-flex items-center justify-center gap-1.5 transition active:scale-95 disabled:opacity-50 cursor-pointer"
            >
              <span>{item.isCatalogDirect ? 'Listo para Envío' : 'Avanzar Etapa'}</span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0" />
            </button>

            {item.orderStatus === 'IN_CUTTING' && (
              <button
                onClick={() =>
                  onSelectCancelOrder({ orderId: item.orderId, orderNumber: item.orderNumber })
                }
                title="En Mesa de Corte (Interceptado con HTTP 400)"
                className="w-full px-3.5 py-2.5 border border-red-200 bg-red-50/70 hover:bg-red-100 hover:border-red-300 text-red-600 rounded-xl text-xs font-bold uppercase tracking-wider inline-flex items-center justify-center gap-1.5 transition active:scale-95 cursor-pointer"
              >
                <XCircle className="w-3.5 h-3.5 shrink-0" />
                <span>Cancelar Pedido</span>
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
