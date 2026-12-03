import React from 'react';
import { ArrowRight, Check, MessageCircle } from 'lucide-react';
import { formatCurrencyPEN } from '../../../lib/utils/format-currency';
import { ConfirmedOrderSummary } from '../types/checkout.types';
import { ChristmasSnowOverlay } from '../../../components/holiday/ChristmasDecor';

interface CheckoutSuccessViewProps {
  successOrder: ConfirmedOrderSummary;
  onNavigateProfile: () => void;
  onNavigateCatalog: () => void;
}

export const CheckoutSuccessView: React.FC<CheckoutSuccessViewProps> = ({
  successOrder,
  onNavigateProfile,
  onNavigateCatalog,
}) => {
  return (
    <div className="max-w-2xl mx-auto bg-white border border-[#e5e5e5] rounded-3xl overflow-hidden shadow-sm font-sans animate-fade-up">
      <div className="relative overflow-hidden bg-[#121212] text-white px-6 sm:px-10 py-8 border-b border-[#C9A45C]/35 space-y-4">
        <ChristmasSnowOverlay density="light" />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2 text-[10px] font-mono uppercase tracking-[0.2em] text-[#E6C987] font-semibold">
            <span className="w-4 h-4 rounded-full bg-[#C9A45C]/20 border border-[#C9A45C] inline-flex items-center justify-center">
              <Check className="w-2.5 h-2.5 text-[#E6C987]" />
            </span>
            <span>Comprobante Validado</span>
          </span>
          <span className="text-[11px] font-mono text-neutral-400">
            {new Date().toLocaleDateString('es-PE')}
          </span>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div className="space-y-1">
            <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-white">
              Pago registrado
            </h1>
            <p className="text-xs sm:text-sm text-neutral-300">
              Tu pedido ingresó a la cola de confección del taller AMIAS.
            </p>
          </div>
          <span className="px-3.5 py-1.5 rounded-full border border-[#C9A45C]/50 bg-white/5 text-[#E6C987] font-mono font-semibold text-xs self-start sm:self-auto">
            {successOrder.orderNumber}
          </span>
        </div>
      </div>

      <div className="p-6 sm:p-10 space-y-8">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pb-6 border-b border-[#efefef] text-xs">
          <div>
            <span className="text-[10px] uppercase tracking-wider text-neutral-400 font-semibold block">
              Cliente
            </span>
            <strong className="text-[#121212] font-semibold mt-0.5 block">
              {successOrder.customerName}
            </strong>
          </div>
          <div>
            <span className="text-[10px] uppercase tracking-wider text-neutral-400 font-semibold block">
              WhatsApp
            </span>
            <strong className="text-[#121212] font-mono font-semibold mt-0.5 block">
              {successOrder.customerPhone}
            </strong>
          </div>
          <div>
            <span className="text-[10px] uppercase tracking-wider text-neutral-400 font-semibold block">
              Operación
            </span>
            <strong className="text-[#9A7634] font-mono font-semibold mt-0.5 block">
              OP #{successOrder.operationCode}
            </strong>
          </div>
        </div>

        <div className="space-y-4">
          <span className="text-[10px] uppercase tracking-[0.18em] text-neutral-400 font-semibold block">
            Resumen del Pedido
          </span>

          <div className="divide-y divide-[#f2f2f2]">
            {successOrder.items.map((item, idx) => (
              <div key={idx} className="py-3 flex items-center justify-between gap-4 text-xs">
                <div>
                  <span className="font-semibold text-[#121212] block">{item.productName}</span>
                  <span className="text-[11px] text-neutral-500 font-mono">
                    Talla {item.sizeLabel} × {item.quantity} und
                  </span>
                </div>
                <span className="font-mono font-semibold text-[#121212] tabular-nums">
                  {formatCurrencyPEN(item.unitPrice * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          <div className="pt-4 border-t border-[#121212] space-y-2">
            {successOrder.deliveryDestination && (
              <div className="flex items-start justify-between gap-4 text-xs text-neutral-600">
                <span>
                  {successOrder.deliveryMode === 'SHALOM'
                    ? 'Envío Agencia Shalom (pago en destino)'
                    : 'Envío Motorizado Lima'}
                </span>
                <span className="font-medium text-right text-[#121212]">
                  {successOrder.deliveryDestination}
                </span>
              </div>
            )}
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#121212]">
                Total Validado
              </span>
              <span className="text-lg font-mono font-bold text-[#121212] tabular-nums">
                {formatCurrencyPEN(successOrder.totalAmount)}
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <button
            type="button"
            onClick={onNavigateProfile}
            className="h-11 px-5 rounded-full bg-[#121212] hover:bg-neutral-900 border border-[#121212] hover:border-[#C9A45C] text-white text-[11px] font-semibold uppercase tracking-[0.12em] inline-flex items-center justify-center gap-2 transition cursor-pointer"
          >
            <span>Seguir mi pedido</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#E6C987]" />
          </button>

          <button
            type="button"
            onClick={onNavigateCatalog}
            className="h-11 px-5 rounded-full border border-[#d4d4d4] hover:border-[#121212] bg-white text-[#121212] text-[11px] font-semibold uppercase tracking-[0.12em] inline-flex items-center justify-center transition cursor-pointer"
          >
            <span>Volver al catálogo</span>
          </button>
        </div>

        <div className="pt-4 border-t border-[#efefef] text-center text-xs text-neutral-500">
          <span>¿Tienes alguna sugerencia o reclamo sobre tu pedido? </span>
          <a
            href={successOrder.waLink}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-semibold text-[#9A7634] hover:text-[#121212] underline underline-offset-4 transition"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            <span>Enviar sugerencia o reclamo</span>
          </a>
        </div>
      </div>
    </div>
  );
};
