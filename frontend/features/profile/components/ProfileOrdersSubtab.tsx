import React from 'react';
import { Shirt, Printer, Calendar, MessageCircle } from 'lucide-react';
import { OrderTracker } from '../../../components/tracker/OrderTracker';
import { formatCurrencyPEN } from '../../../lib/utils/format-currency';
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
  const historyOrders = [...completedOrders, ...cancelledOrders].sort(
    (a, b) =>
      new Date(b.cancelledAt || b.createdAt).getTime() -
      new Date(a.cancelledAt || a.createdAt).getTime(),
  );

  return (
    <div className="space-y-6">
      {activeOrders.length > 0 ? (
        activeOrders.map((activeOrder) => (
          <div
            key={activeOrder.id}
            className="border border-[#e8e8e8] rounded-3xl p-6 lg:p-8 bg-white space-y-6 shadow-sm"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-[#f0f0f0] pb-4 gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-base text-[#121212] font-mono">
                    {activeOrder.orderNumber}
                  </span>
                  <span className="text-[10px] uppercase font-bold tracking-wider px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300">
                    {activeOrder.status === 'PENDING_PAYMENT'
                      ? 'Pendiente de Comprobante'
                      : activeOrder.hasCustomDtf === false
                      ? activeOrder.status === 'CONFIRMED'
                        ? 'Pago Validado · En Preparación'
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
                  Concierto:{' '}
                  <strong>
                    {activeOrder.items[0]?.concertEventName ||
                      'Coldplay Music of the Spheres (Estadio Nacional)'}
                  </strong>
                </p>
              </div>
              <span className="text-lg font-bold text-[#121212] font-mono">
                {formatCurrencyPEN(activeOrder.totalAmount)}
              </span>
            </div>

            {activeOrder.hasCustomDtf === false ? (
              <div className="rounded-xl border border-[#e5e5e5] bg-[#fafafa] px-4 py-3.5 text-xs text-neutral-600 leading-relaxed">
                {activeOrder.status === 'READY' ? (
                  <p>
                    <strong className="text-[#121212]">Pedido listo para despacho:</strong>{' '}
                    Tu prenda de catálogo fue separada de almacén y está lista para envío. Recibirás una notificación y correo apenas sea entregada al motorizado o agencia Shalom.
                  </p>
                ) : activeOrder.status === 'CONFIRMED' ? (
                  <p>
                    <strong className="text-[#121212]">Pago confirmado · Catálogo directo:</strong>{' '}
                    Tu pedido corresponde a una prenda de stock directo y no pasa por etapas de confección DTF. Te avisaremos únicamente cuando entre en ruta de envío.
                  </p>
                ) : (
                  <p>
                    <strong className="text-[#121212]">Validación de pago en curso:</strong>{' '}
                    Revisaremos tu comprobante para separar tu prenda de catálogo y preparar el envío directo.
                  </p>
                )}
              </div>
            ) : (
              <OrderTracker
                currentStatus={activeOrder.status}
                orderNumber={activeOrder.orderNumber}
                updatedAt={activeOrder.createdAt}
              />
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

              {activeOrder.hasCustomDtf === false ? (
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
                  <Calendar className="w-3.5 h-3.5" /> Despacho Estimado
                </span>
                <strong className="text-neutral-900 block">
                  {activeOrder.items[0]?.eventDate
                    ? new Date(activeOrder.items[0].eventDate).toLocaleDateString('es-PE')
                    : 'Envío 24–48 h'}
                </strong>
                <span className="text-neutral-500">
                  {activeOrder.deliveryMode === 'SHALOM' && activeOrder.shalomAgencyAddress
                    ? `Shalom: ${activeOrder.shalomAgencyAddress} · Lun–Sáb`
                    : activeOrder.deliveryDistrict
                    ? `Motorizado ${activeOrder.deliveryDistrict} · Lun–Sáb`
                    : 'Entregas Lunes a Sábado'}
                </span>
              </div>
            </div>
          </div>
        ))
      ) : (
        <div className="p-8 border border-dashed border-neutral-300 rounded-3xl text-center text-xs text-neutral-500">
          No tienes ningún pedido activo en confección en este momento.
        </div>
      )}

      <div className="border border-[#e8e8e8] p-6 lg:p-8 bg-white rounded-3xl space-y-4 shadow-sm">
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
