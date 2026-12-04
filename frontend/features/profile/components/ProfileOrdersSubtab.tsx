import React from 'react';
import { Shirt, Printer, Calendar, MessageCircle } from 'lucide-react';
import { OrderTracker } from '../../../components/tracker/OrderTracker';
import { formatCurrencyPEN } from '../../../lib/utils/format-currency';
import { resolveReadyAndEstimatedDates } from '../../../lib/delivery/delivery-schedule';
import { useStoreWhatsAppNumber } from '../../../lib/utils/store-contact';
import { generateClientSupportWhatsAppLink } from '../../../lib/utils/whatsapp-link';
import { ActiveOrderData } from '../types/profile.types';

interface ProfileOrdersSubtabProps {
  activeOrders: ActiveOrderData[];
  completedOrders: any[];
  cancelledOrders?: ActiveOrderData[];
  customerName?: string;
}

export const ProfileOrdersSubtab: React.FC<ProfileOrdersSubtabProps> = ({
  activeOrders,
  completedOrders,
  cancelledOrders = [],
  customerName = 'Cliente AMIAS',
}) => {
  const storeWhatsapp = useStoreWhatsAppNumber();
  const historyOrders = [...completedOrders, ...cancelledOrders].sort(
    (a, b) =>
      new Date(b.cancelledAt || b.createdAt).getTime() -
      new Date(a.cancelledAt || a.createdAt).getTime(),
  );

  return (
    <div className="space-y-6">
      {activeOrders.length > 0 ? (
        activeOrders.map((activeOrder) => {
          const isCustomOrder = activeOrder.hasCustomDtf !== false;
          const { readyLabel, estimatedDeliveryLabel } = resolveReadyAndEstimatedDates({
            status: activeOrder.status,
            readyAt: activeOrder.readyAt,
            estimatedDeliveryAt: activeOrder.estimatedDeliveryAt,
            updatedAt: activeOrder.updatedAt || activeOrder.createdAt,
          });
          const itemEventName = activeOrder.items[0]?.concertEventName?.trim();
          const itemProductName = activeOrder.items[0]?.productName?.trim();

          return (
          <div
            key={activeOrder.id}
            className="border border-[#e8e8e8] rounded-3xl p-4 sm:p-6 lg:p-8 bg-white space-y-5 sm:space-y-6 shadow-sm"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-[#f0f0f0] pb-4 gap-2">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-bold text-base text-[#121212] font-mono">
                    {activeOrder.orderNumber}
                  </span>
                  <span className="text-[10px] uppercase font-bold tracking-wider px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300">
                    {activeOrder.status === 'PENDING_PAYMENT'
                      ? 'Pendiente de Comprobante'
                      : !isCustomOrder
                      ? activeOrder.status === 'CONFIRMED'
                        ? 'Pago Registrado · Por Aprobar'
                        : 'Listo para Envío'
                      : activeOrder.status === 'CONFIRMED'
                      ? 'Confirmado'
                      : activeOrder.status === 'IN_CUTTING'
                      ? 'En Mesa de Corte'
                      : activeOrder.status === 'DTF_PRINTING'
                      ? 'Estampado DTF'
                      : 'Listo en Taller · Por Despachar'}
                  </span>
                </div>
                <p className="text-xs text-neutral-500 mt-1">
                  {itemEventName ? 'Evento / Línea: ' : isCustomOrder ? 'Confección: ' : 'Prenda: '}
                  <strong>
                    {itemEventName ||
                      (isCustomOrder
                        ? itemProductName || 'Personalizado DTF AMIAS'
                        : itemProductName || 'Colección AMIAS')}
                  </strong>
                </p>
              </div>
              <span className="text-lg font-bold text-[#121212] font-mono">
                {formatCurrencyPEN(activeOrder.totalAmount)}
              </span>
            </div>

            {!isCustomOrder ? (
              <div className="rounded-xl border border-[#e5e5e5] bg-[#fafafa] px-4 py-3.5 text-xs text-neutral-600 leading-relaxed">
                {activeOrder.status === 'READY' ? (
                  <p>
                    <strong className="text-[#121212]">
                      Pedido aprobado · Listo para el envío{readyLabel ? ` (${readyLabel})` : ''}:
                    </strong>{' '}
                    Tu prenda de catálogo fue separada y está lista para envío. Se entregará{' '}
                    <strong className="text-[#121212]">2 días después</strong> de quedar lista para envío
                    {estimatedDeliveryLabel ? ` (fecha estimada de entrega: ${estimatedDeliveryLabel}).` : '.'}
                  </p>
                ) : activeOrder.status === 'CONFIRMED' ? (
                  <p>
                    <strong className="text-[#121212]">Pago registrado · En validación del taller:</strong>{' '}
                    Revisaremos tu comprobante para aprobar tu pedido y dejarlo listo para el envío (la entrega se realiza 2 días después de quedar listo para envío).
                  </p>
                ) : (
                  <p>
                    <strong className="text-[#121212]">Validación de pago en curso:</strong>{' '}
                    Revisaremos tu comprobante para separar tu prenda de catálogo y preparar el envío directo.
                  </p>
                )}
              </div>
            ) : (
              <div className="space-y-3">
                <OrderTracker
                  currentStatus={activeOrder.status}
                  orderNumber={activeOrder.orderNumber}
                  updatedAt={activeOrder.readyAt || activeOrder.updatedAt || activeOrder.createdAt}
                />
                {activeOrder.status !== 'PENDING_PAYMENT' && (
                  <div className="rounded-xl border border-[#e5e5e5] bg-[#fafafa] px-4 py-3 text-xs text-neutral-600 leading-relaxed">
                    {activeOrder.status === 'READY' ? (
                      <p>
                        <strong className="text-[#121212]">
                          Listo para el envío{readyLabel ? ` (${readyLabel})` : ''}:
                        </strong>{' '}
                        Tu prenda personalizada terminó confección y control de calidad. Se entregará{' '}
                        <strong className="text-[#121212]">2 días después</strong>
                        {estimatedDeliveryLabel ? ` (fecha estimada de entrega: ${estimatedDeliveryLabel}).` : '.'}
                      </p>
                    ) : activeOrder.status === 'IN_CUTTING' || activeOrder.status === 'DTF_PRINTING' ? (
                      <p>
                        <strong className="text-[#121212]">Pedido aprobado · En confección personalizada:</strong>{' '}
                        Aprobamos tu comprobante. Una vez que tu pedido figure como{' '}
                        <strong className="text-[#121212]">Listo para el envío</strong>, se entregará 2 días después.
                      </p>
                    ) : (
                      <p>
                        <strong className="text-[#121212]">Pago registrado · Por aprobar en taller:</strong>{' '}
                        En breve validaremos tu comprobante. Una vez listo para el envío, se entregará 2 días después.
                      </p>
                    )}
                  </div>
                )}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 text-xs font-sans">
              <div className="p-4 bg-[#fbfbfb] border border-[#e8e8e8] rounded-2xl space-y-1">
                <span className="text-neutral-400 text-[10px] uppercase font-bold tracking-wider flex items-center gap-1">
                  <Shirt className="w-3.5 h-3.5" /> Prenda &amp; Corte
                </span>
                <strong className="text-neutral-900 block">
                  {activeOrder.items[0]?.cutName || 'Boxy Fit'} (
                  {activeOrder.items[0]?.grammageGsm || 240}g)
                </strong>
                <span className="text-neutral-500">
                  {activeOrder.items[0]?.colorName || 'Color oficial'} • Talla {activeOrder.items[0]?.sizeLabel || 'L'}
                </span>
              </div>

              {!isCustomOrder ? (
                <div className="p-4 bg-[#fbfbfb] border border-[#e8e8e8] rounded-2xl space-y-1">
                  <span className="text-neutral-400 text-[10px] uppercase font-bold tracking-wider flex items-center gap-1">
                    <Printer className="w-3.5 h-3.5" /> Modalidad de Compra
                  </span>
                  <strong className="text-neutral-900 block">Catálogo Directo AMIAS</strong>
                  <span className="text-neutral-500">Stock de taller · Sin etapas DTF</span>
                </div>
              ) : (
                <div className="p-4 bg-[#fbfbfb] border border-[#e8e8e8] rounded-2xl space-y-1">
                  <span className="text-neutral-400 text-[10px] uppercase font-bold tracking-wider flex items-center gap-1">
                    <Printer className="w-3.5 h-3.5" /> Impresión DTF
                  </span>
                  <strong className="text-neutral-900 block">DTF Textil 300 DPI</strong>
                  <span className="text-neutral-500">Personalizado a medida</span>
                </div>
              )}

              <div className="p-4 bg-[#fbfbfb] border border-[#e8e8e8] rounded-2xl space-y-1">
                <span className="text-neutral-400 text-[10px] uppercase font-bold tracking-wider flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" />{' '}
                  {activeOrder.status === 'READY' && readyLabel ? 'Listo para Envío' : 'Entrega Estimada'}
                </span>
                <strong className="text-neutral-900 block">
                  {activeOrder.status === 'READY' && readyLabel
                    ? readyLabel
                    : '2 días después de Listo para Envío'}
                </strong>
                {activeOrder.status === 'READY' && estimatedDeliveryLabel && (
                  <span className="text-[#9A7634] font-semibold block">
                    Entrega: {estimatedDeliveryLabel} (+2 días)
                  </span>
                )}
                <span className="text-neutral-500 block">
                  {activeOrder.deliveryMode === 'SHALOM' && activeOrder.shalomAgencyAddress
                    ? `Shalom: ${activeOrder.shalomAgencyAddress} · Lun–Sáb (9am–7pm)`
                    : activeOrder.deliveryDistrict
                    ? `Motorizado ${activeOrder.deliveryDistrict} · Lun–Sáb (9am–7pm)`
                    : 'Entregas Lunes a Sábado de 9am a 7pm'}
                </span>
              </div>
            </div>
          </div>
          );
        })
      ) : (
        <div className="p-8 border border-dashed border-neutral-300 rounded-3xl text-center text-xs text-neutral-500">
          No tienes ningún pedido activo en confección en este momento.
        </div>
      )}

      <div className="border border-[#e8e8e8] p-4 sm:p-6 lg:p-8 bg-white rounded-3xl space-y-4 shadow-sm">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#121212]">
            Historial de Pedidos
          </h3>
          {historyOrders.length > 0 && (
            <span className="text-[11px] font-mono text-neutral-400">
              {historyOrders.length} {historyOrders.length === 1 ? 'registro' : 'registros'}
            </span>
          )}
        </div>

        {historyOrders.length === 0 ? (
          <p className="text-xs text-neutral-400 py-2">
            Aún no registras pedidos finalizados o cancelados.
          </p>
        ) : (
          <div className="divide-y divide-[#f0f0f0] text-xs">
            {historyOrders.map((order) => {
              const isCancelled = order.status === 'CANCELLED';
              return (
                <div
                  key={order.id}
                  className="py-3.5 flex flex-col sm:flex-row sm:items-start justify-between gap-3"
                >
                  <div className="space-y-1 min-w-0">
                    <strong className="text-neutral-900 block">
                      {order.items[0]?.productName || 'Prenda AMIAS'}
                    </strong>
                    <span className="text-neutral-400 text-[11px] font-mono block">
                      Orden {order.orderNumber} ·{' '}
                      {new Date(order.cancelledAt || order.createdAt).toLocaleDateString('es-PE')}
                    </span>
                    {isCancelled && (
                      <div className="pt-1 space-y-1">
                        <p className="text-[11px] text-neutral-600 leading-relaxed">
                          Motivo:{' '}
                          {order.cancellationReason ||
                            'Comprobante observado durante la validación.'}
                        </p>
                        <a
                          href={generateClientSupportWhatsAppLink({
                            customerName,
                            orderNumber: order.orderNumber,
                            reason: order.cancellationReason,
                            storePhoneNumber: storeWhatsapp,
                          })}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#9A7634] hover:text-[#121212] transition"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          <span>Consultar por WhatsApp</span>
                        </a>
                      </div>
                    )}
                  </div>

                  <div className="sm:text-right flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
                    <span className="font-bold text-neutral-900 font-mono">
                      {formatCurrencyPEN(order.totalAmount)}
                    </span>
                    <span
                      className={`text-[10px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${
                        isCancelled
                          ? 'bg-red-50 text-red-700 border-red-200'
                          : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      }`}
                    >
                      {isCancelled ? 'Cancelado' : 'En Camino / Entregado'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
