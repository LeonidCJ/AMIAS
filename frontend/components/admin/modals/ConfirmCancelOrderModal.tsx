import React, { useState } from 'react';
import { XCircle, X } from 'lucide-react';

export interface ConfirmCancelOrderModalProps {
  orderNumber: string;
  isCancelling?: boolean;
  onConfirm: (reason: string) => void;
  onClose: () => void;
}

const PRESET_REASONS = [
  'El monto del voucher no coincide con el total del pedido',
  'La imagen del comprobante es ilegible o está incompleta',
  'El código de operación no figura o es inválido en Yape/BCP',
  'Cancelación solicitada directamente por el cliente',
];

export const ConfirmCancelOrderModal: React.FC<ConfirmCancelOrderModalProps> = ({
  orderNumber,
  isCancelling = false,
  onConfirm,
  onClose,
}) => {
  const [reason, setReason] = useState(PRESET_REASONS[0]);

  const trimmedReason = reason.trim();
  const isValid = trimmedReason.length >= 5;

  return (
    <div className="fixed inset-0 bg-black/55 backdrop-blur-[2px] z-50 flex items-center justify-center p-4 font-sans">
      <div className="bg-white border border-[#d4d4d4] rounded-3xl w-full max-w-lg p-6 sm:p-7 relative space-y-5 shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 w-8 h-8 rounded-full flex items-center justify-center text-neutral-400 hover:text-[#121212] hover:bg-neutral-100 cursor-pointer transition"
          aria-label="Cerrar"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="space-y-2 text-center pr-4">
          <div className="w-11 h-11 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto">
            <XCircle className="w-6 h-6" />
          </div>
          <h2 className="text-lg sm:text-xl font-bold uppercase text-[#121212] tracking-tight">
            Rechazar / Cancelar {orderNumber}
          </h2>
          <p className="text-xs text-neutral-600 leading-relaxed max-w-md mx-auto">
            El motivo seleccionado se enviará como notificación al portal del cliente y quedará registrado en el historial de la orden.
          </p>
        </div>

        <div className="space-y-2.5">
          <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-500 font-semibold block">
            Motivos frecuentes
          </span>
          <div className="flex flex-wrap gap-1.5">
            {PRESET_REASONS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setReason(preset)}
                className={`px-3 py-1.5 rounded-full text-[11px] font-medium border transition cursor-pointer text-left ${
                  reason === preset
                    ? 'bg-[#121212] text-white border-[#121212]'
                    : 'bg-[#fafafa] text-neutral-700 border-[#e5e5e5] hover:border-neutral-400'
                }`}
              >
                {preset}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="cancel-order-reason"
            className="text-[10px] font-mono uppercase tracking-wider text-neutral-500 font-semibold block"
          >
            Motivo para el cliente *
          </label>
          <textarea
            id="cancel-order-reason"
            rows={3}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Describe el motivo de observación o cancelación..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#d4d4d4] focus:border-[#121212] focus:outline-none text-xs text-[#121212] leading-relaxed resize-none"
          />
        </div>

        <div className="pt-1 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={onClose}
            className="h-11 px-4 rounded-full border border-[#d4d4d4] bg-white hover:bg-neutral-100 text-xs font-semibold text-[#121212] cursor-pointer transition"
          >
            Volver
          </button>
          <button
            type="button"
            disabled={isCancelling || !isValid}
            onClick={() => onConfirm(trimmedReason)}
            className="h-11 px-4 bg-red-600 hover:bg-red-700 text-white rounded-full text-xs font-semibold transition cursor-pointer disabled:opacity-50"
          >
            {isCancelling ? 'Cancelando...' : 'Confirmar rechazo'}
          </button>
        </div>
      </div>
    </div>
  );
};
