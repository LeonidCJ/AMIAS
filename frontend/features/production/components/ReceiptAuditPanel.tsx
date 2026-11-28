import React from 'react';
import { ShieldCheck, User, PackageCheck } from 'lucide-react';
import { QueueItem } from '../../../components/admin/ProductionQueueTable';
import { formatCurrencyPEN } from '../../../lib/utils/format-currency';

interface ReceiptAuditPanelProps {
  item: QueueItem;
  opCode: string;
  shaHash?: string | null;
}

export const ReceiptAuditPanel: React.FC<ReceiptAuditPanelProps> = ({
  item,
  opCode,
  shaHash,
}) => {
  return (
    <div className="lg:col-span-5 space-y-4 text-xs">
      {/* Resumen de monto y operación */}
      <div className="bg-[#121212] text-white rounded-2xl p-5 border border-[#262626]">
        <p className="text-[10px] font-mono uppercase tracking-[0.18em] text-[#a3a3a3] mb-3.5">
          Cotejo de pago
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1">
            <span className="block text-[10px] font-mono uppercase tracking-wider text-[#9a9a9a]">
              Monto del pedido
            </span>
            <p className="text-2xl font-bold font-mono tracking-tight text-white tabular-nums">
              {formatCurrencyPEN(item.totalPrice)}
            </p>
            <p className="text-[11px] text-[#a3a3a3]">
              Debe coincidir con el voucher
            </p>
          </div>

          <div className="space-y-1 sm:border-l sm:border-[#2a2a2a] sm:pl-4">
            <span className="block text-[10px] font-mono uppercase tracking-wider text-[#9a9a9a]">
              N.° de operación
            </span>
            <p className="text-xl font-bold font-mono tracking-tight text-[#E6C987] break-all">
              #{opCode}
            </p>
            <p className="text-[11px] text-[#a3a3a3]">
              Código único registrado
            </p>
          </div>
        </div>
      </div>

      {/* Datos del cliente y especificación textil */}
      <div className="bg-white border border-[#e5e5e5] rounded-2xl p-5 space-y-4">
        <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#efefef]">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#525252]">
            <User className="w-3.5 h-3.5 text-[#9A7634]" />
            Cliente y prenda
          </span>
          <span className="font-mono text-[11px] font-semibold text-[#121212] bg-[#f5f5f5] px-2.5 py-0.5 rounded-full">
            {item.orderNumber}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <span className="block text-[10px] font-mono uppercase tracking-wider text-[#8a8a8a]">
              Cliente
            </span>
            <p className="text-sm font-semibold text-[#121212] mt-0.5 truncate" title={item.customerName}>
              {item.customerName}
            </p>
          </div>
          <div>
            <span className="block text-[10px] font-mono uppercase tracking-wider text-[#8a8a8a]">
              Teléfono
            </span>
            <p className="text-sm font-semibold font-mono text-[#121212] mt-0.5 tabular-nums">
              {item.customerPhone}
            </p>
          </div>
        </div>

        <div className="pt-3 border-t border-[#efefef] space-y-1.5">
          <span className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider text-[#8a8a8a]">
            <PackageCheck className="w-3.5 h-3.5 text-[#737373]" />
            Especificación del pedido
          </span>
          <p className="text-sm font-semibold text-[#121212] leading-snug">
            {item.productName}
          </p>
          <p className="text-xs text-[#525252]">
            Talla <span className="font-semibold text-[#121212]">{item.sizeLabel}</span> ·{' '}
            {item.quantity} {item.quantity === 1 ? 'unidad' : 'unidades'}
          </p>
          <p className="text-[11px] font-mono text-[#737373] leading-relaxed">
            {item.cutName} ({item.grammageGsm}g)
            {item.concertEventName ? ` · ${item.concertEventName}` : ''}
          </p>
        </div>
      </div>

      {/* Estado discreto de unicidad */}
      <div className="flex items-center justify-between gap-2 px-4 py-2.5 rounded-xl bg-[#fafafa] border border-[#e5e5e5] text-[11px] text-[#525252]">
        <span className="inline-flex items-center gap-2 font-medium text-[#121212]">
          <ShieldCheck className="w-4 h-4 text-[#9A7634] shrink-0" />
          Comprobante único validado
        </span>
        {shaHash ? (
          <span
            className="font-mono text-[#737373] truncate max-w-[150px]"
            title={shaHash}
          >
            Ref. {shaHash.slice(0, 12)}
          </span>
        ) : null}
      </div>
    </div>
  );
};
