import React from 'react';
import {
  CheckCircle2,
  ArrowRight,
  Eye,
  Scissors,
  Trash2,
  XCircle,
  Printer,
  Receipt,
  Truck,
} from 'lucide-react';
import { formatCurrencyPEN } from '../../../lib/utils/format-currency';
import {
  formatLimaDate,
  resolveReadyAndEstimatedDates,
} from '../../../lib/delivery/delivery-schedule';
import { QueueItem } from '../../../components/admin/ProductionQueueTable';
import {
  QueueOrderStatusBadge,
  QueuePriorityBadge,
} from './ProductionQueueBadges';

interface ProductionQueueDesktopRowProps {
  item: QueueItem;
  updatingOrderId: string | null;
  onAdvanceStatus: (orderId: string, currentStatus: string, isCatalogDirect?: boolean) => void;
  onStartProductionWithStockDeduction: (orderId: string) => void;
  onSelectCancelOrder: (order: { orderId: string; orderNumber: string }) => void;
  onSelectDeleteOrder?: (order: { orderId: string; orderNumber: string }) => void;
  onViewArtPresignedUrl: (orderId: string, itemId: string) => void;
  onOpenTechnicalSheet: (item: QueueItem) => void;
  onOpenReceiptViewer: (item: QueueItem) => void;
}

export const ProductionQueueDesktopRow: React.FC<ProductionQueueDesktopRowProps> = ({
  item,
  updatingOrderId,
  onAdvanceStatus,
  onStartProductionWithStockDeduction,
  onSelectCancelOrder,
  onSelectDeleteOrder,
  onViewArtPresignedUrl,
  onOpenTechnicalSheet,
  onOpenReceiptViewer,
}) => {
  const isReadyForDispatch = item.orderStatus === 'READY';
  const isCompleted = item.orderStatus === 'COMPLETED';
  const { readyLabel, estimatedDeliveryLabel } = resolveReadyAndEstimatedDates({
    status: item.orderStatus,
    readyAt: item.readyAt,
    estimatedDeliveryAt: item.estimatedDeliveryAt,
    updatedAt: item.orderUpdatedAt || item.orderCreatedAt,
  });

  return (
    <tr
      className={`transition align-middle ${
        isCompleted
          ? 'bg-neutral-50/40 hover:bg-neutral-50 text-neutral-600'
          : 'hover:bg-neutral-50/80'
      }`}
    >
      {/* Priority & Event / Dispatch Schedule */}
      <td className="py-3.5 pl-4 pr-2.5 space-y-1 align-middle min-w-[165px] max-w-[215px]">
        <QueuePriorityBadge item={item} />

        <div className="font-bold text-[#121212] text-xs leading-snug">
          {item.concertEventName}
        </div>
        {isReadyForDispatch ? (
          <div className="text-[10px] font-mono leading-snug space-y-0.5">
            <div className="text-neutral-600">
              Listo envío: <strong className="text-[#121212]">{readyLabel || 'Hoy'}</strong>
            </div>
            {estimatedDeliveryLabel && (
              <div className="text-[#9A7634] font-semibold">
                Entrega (+2d): {estimatedDeliveryLabel}
              </div>
            )}
          </div>
        ) : isCompleted ? (
          <div className="text-[10px] text-neutral-500 font-mono leading-snug">
            {readyLabel ? `Listo: ${readyLabel} · Despachado` : 'Despachado en ruta'}
          </div>
        ) : (
          <div className="text-[10px] text-neutral-400 font-mono leading-snug">
            {item.eventDate
              ? `${formatLimaDate(item.eventDate)} · ${item.eventVenue}`
              : `Pedido ${formatLimaDate(item.orderCreatedAt)} · ${item.eventVenue}`}
          </div>
        )}
      </td>

      {/* Order Number & Customer */}
      <td className="py-3.5 px-2.5 space-y-0.5 align-middle min-w-[120px] max-w-[155px]">
        <span className="font-mono font-extrabold text-xs text-[#121212] block whitespace-nowrap">
          {item.orderNumber}
        </span>
        <span className="font-bold text-neutral-700 block text-xs leading-snug">
          {item.customerName}
        </span>
        <span className="text-[10px] text-neutral-400 font-mono block whitespace-nowrap">
          {item.customerPhone}
        </span>
        {item.deliveryMode === 'SHALOM' && item.shalomAgencyAddress ? (
          <span className="text-[10px] text-[#9A7634] font-medium block truncate max-w-[145px]" title={item.shalomAgencyAddress}>
            Shalom · {item.shalomAgencyAddress}
          </span>
        ) : item.deliveryDistrict ? (
          <span className="text-[10px] text-neutral-500 font-medium block truncate max-w-[145px]" title={item.deliveryAddress || item.deliveryDistrict}>
            Lima · {item.deliveryDistrict}
          </span>
        ) : null}
      </td>

      {/* Product & Cut */}
      <td className="py-3.5 px-2.5 space-y-0.5 align-middle min-w-[135px] max-w-[175px]">
        <span className="font-bold text-[#121212] block text-xs leading-snug">
          {item.productName}
        </span>
        <span className="text-[10px] text-neutral-500 font-mono block leading-snug">
          {item.cutName} ({item.grammageGsm}g){item.colorName ? ` · ${item.colorName}` : ''}
        </span>
      </td>

      {/* Size & Quantity */}
      <td className="py-3.5 px-2 text-center align-middle whitespace-nowrap">
        <span className="inline-block bg-[#121212] text-white text-[10.5px] font-mono font-bold px-2 py-0.5 rounded-md">
          Talla {item.sizeLabel}
        </span>
        <span className="text-[11px] font-bold text-neutral-800 block pt-1">
          x{item.quantity} und
        </span>
      </td>

      {/* 3 Filas Verticales: Voucher + Arte DTF + Ficha */}
      <td className="py-3 px-2 text-center align-middle whitespace-nowrap">
        <div className="flex flex-col items-stretch justify-center gap-1 w-[88px] mx-auto">
          <button
            onClick={() => onOpenReceiptViewer(item)}
            title="Ver imagen del Voucher subido por el cliente, Monto y N° de Operación"
            className="px-2 py-1 bg-emerald-50 hover:bg-emerald-100 text-neutral-900 border border-emerald-300 rounded-lg text-[9.5px] font-bold uppercase tracking-wide inline-flex items-center justify-center gap-1 transition cursor-pointer"
          >
            <Receipt className="w-3 h-3 text-emerald-700 shrink-0" />
            <span>Voucher</span>
          </button>

          <button
            onClick={() => onViewArtPresignedUrl(item.orderId, item.itemId)}
            title={item.isCatalogDirect ? 'Ver Imagen de la Prenda' : 'Ver Arte DTF 300 DPI'}
            className="px-2 py-1 bg-neutral-100 hover:bg-neutral-200 text-neutral-900 border border-neutral-300 rounded-lg text-[9.5px] font-bold uppercase tracking-wide inline-flex items-center justify-center gap-1 transition cursor-pointer"
          >
            <Eye className="w-3 h-3 text-blue-600 shrink-0" />
            <span>{item.isCatalogDirect ? 'Imagen' : 'Arte DTF'}</span>
          </button>

          <button
            onClick={() => onOpenTechnicalSheet(item)}
            title="Abrir e Imprimir Ficha Técnica de Taller"
            className="px-2 py-1 bg-amber-50 hover:bg-amber-100 text-neutral-900 border border-amber-300 rounded-lg text-[9.5px] font-bold uppercase tracking-wide inline-flex items-center justify-center gap-1 transition cursor-pointer"
          >
            <Printer className="w-3 h-3 text-amber-700 shrink-0" />
            <span>Ficha</span>
          </button>
        </div>
      </td>

      {/* Total PEN & Operation Code */}
      <td className="py-3.5 px-2 text-right font-mono align-middle whitespace-nowrap tabular-nums">
        <span className="font-bold text-[#121212] block">
          {formatCurrencyPEN(item.totalPrice)}
        </span>
        {item.receiptOperationCode && (
          <span className="text-[10px] text-emerald-700 font-bold block">
            OP #{item.receiptOperationCode}
          </span>
        )}
      </td>

      {/* Status Badge */}
      <td className="py-3.5 px-2 text-center align-middle whitespace-nowrap">
        <QueueOrderStatusBadge item={item} />
      </td>

      {/* Action Buttons */}
      <td className="py-3 pl-2.5 pr-4 text-right align-middle whitespace-nowrap">
        <div className="flex flex-col items-stretch justify-center gap-1.5 w-[158px] ml-auto">
          {item.orderStatus === 'CONFIRMED' ? (
            <>
              <button
                onClick={() => onStartProductionWithStockDeduction(item.orderId)}
                disabled={updatingOrderId === item.orderId}
                className="w-full px-2.5 py-2 bg-[#121212] hover:bg-neutral-800 text-white border border-[#121212] rounded-xl text-[9.5px] uppercase tracking-wide font-bold inline-flex items-center justify-center gap-1.5 transition active:scale-95 disabled:opacity-50 cursor-pointer shadow-xs whitespace-nowrap"
              >
                <Scissors className="w-3 h-3 text-amber-300 shrink-0" />
                <span>{item.isCatalogDirect ? 'Aprobar y Preparar' : 'Iniciar Confección'}</span>
              </button>

              <button
                onClick={() =>
                  onSelectCancelOrder({ orderId: item.orderId, orderNumber: item.orderNumber })
                }
                title="Cancelar Pedido"
                className="w-full px-2.5 py-2 border border-red-200 bg-red-50/70 hover:bg-red-100 hover:border-red-300 text-red-600 rounded-xl text-[9.5px] font-bold uppercase tracking-wide inline-flex items-center justify-center gap-1.5 transition active:scale-95 cursor-pointer whitespace-nowrap"
              >
                <XCircle className="w-3 h-3 shrink-0" />
                <span>Cancelar Pedido</span>
              </button>
            </>
          ) : isReadyForDispatch ? (
            <button
              onClick={() => onAdvanceStatus(item.orderId, item.orderStatus, item.isCatalogDirect)}
              disabled={updatingOrderId === item.orderId}
              className="w-full px-2.5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white border border-emerald-700 rounded-xl text-[9.5px] uppercase tracking-wide font-bold inline-flex items-center justify-center gap-1.5 transition active:scale-95 disabled:opacity-50 cursor-pointer shadow-xs whitespace-nowrap"
            >
              <Truck className="w-3 h-3 shrink-0" />
              <span>Despachar / En Camino</span>
            </button>
          ) : isCompleted ? (
            <div className="flex flex-col items-end gap-1">
              <span className="text-[10px] font-bold text-emerald-600 inline-flex items-center justify-end gap-1 py-0.5">
                <CheckCircle2 className="w-3.5 h-3.5" /> Entregado
              </span>
              {onSelectDeleteOrder && (
                <button
                  type="button"
                  onClick={() => onSelectDeleteOrder({ orderId: item.orderId, orderNumber: item.orderNumber })}
                  title="Eliminar pedido entregado para liberar espacio"
                  className="px-2.5 py-1 border border-red-200 bg-red-50/70 hover:bg-red-100 text-red-600 rounded-lg text-[9.5px] font-bold uppercase tracking-wide inline-flex items-center gap-1 transition cursor-pointer"
                >
                  <Trash2 className="w-3 h-3 shrink-0" />
                  <span>Eliminar</span>
                </button>
              )}
            </div>
          ) : (
            <>
              <button
                onClick={() => onAdvanceStatus(item.orderId, item.orderStatus, item.isCatalogDirect)}
                disabled={updatingOrderId === item.orderId}
                className="w-full px-2.5 py-2 bg-white hover:bg-neutral-900 text-[#121212] hover:text-white border border-[#121212] rounded-xl text-[9.5px] uppercase tracking-wide font-bold inline-flex items-center justify-center gap-1.5 transition active:scale-95 disabled:opacity-50 cursor-pointer whitespace-nowrap"
              >
                <span>{item.isCatalogDirect ? 'Listo para Envío' : 'Avanzar Etapa'}</span>
                <ArrowRight className="w-3 h-3 shrink-0" />
              </button>

              {item.orderStatus === 'IN_CUTTING' && (
                <button
                  onClick={() =>
                    onSelectCancelOrder({ orderId: item.orderId, orderNumber: item.orderNumber })
                  }
                  title="Pedido en Mesa de Corte (Bloqueado por Middleware HTTP 400)"
                  className="w-full px-2.5 py-1.5 border border-red-200 bg-red-50/70 hover:bg-red-100 hover:border-red-300 text-red-600 rounded-xl text-[9.5px] font-bold uppercase tracking-wide inline-flex items-center justify-center gap-1.5 transition active:scale-95 cursor-pointer whitespace-nowrap"
                >
                  <XCircle className="w-3 h-3 shrink-0" />
                  <span>Cancelar Pedido</span>
                </button>
              )}
            </>
          )}
        </div>
      </td>
    </tr>
  );
};
