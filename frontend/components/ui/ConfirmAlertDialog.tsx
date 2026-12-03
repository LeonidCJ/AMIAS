'use client';

import React, { useEffect } from 'react';
import { AlertTriangle, X } from 'lucide-react';

export interface ConfirmAlertDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  loading?: boolean;
  onConfirm: () => void | Promise<void>;
  onCancel: () => void;
}

export const ConfirmAlertDialog: React.FC<ConfirmAlertDialogProps> = ({
  open,
  title,
  description,
  confirmLabel = 'Sí, eliminar',
  cancelLabel = 'Cancelar',
  loading = false,
  onConfirm,
  onCancel,
}) => {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !loading) onCancel();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, loading, onCancel]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="confirm-alert-title"
      aria-describedby="confirm-alert-desc"
      onClick={() => {
        if (!loading) onCancel();
      }}
    >
      <div
        className="relative w-full max-w-md bg-white border border-[#e5e5e5] rounded-2xl shadow-2xl p-6 sm:p-7 space-y-5 font-sans text-center"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          disabled={loading}
          onClick={onCancel}
          aria-label="Cerrar diálogo"
          className="absolute top-3.5 right-3.5 p-1.5 rounded-full text-neutral-400 hover:text-[#121212] hover:bg-neutral-100 transition cursor-pointer disabled:opacity-40"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex flex-col items-center space-y-3 pt-1">
          <span className="w-12 h-12 rounded-full bg-red-50 border border-red-200 text-red-600 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-5 h-5" />
          </span>

          <div className="space-y-1.5 max-w-sm mx-auto">
            <h3
              id="confirm-alert-title"
              className="font-display text-base sm:text-lg font-bold text-[#121212] leading-snug text-balance"
            >
              {title}
            </h3>
            <p
              id="confirm-alert-desc"
              className="text-xs sm:text-[13px] text-neutral-600 leading-relaxed text-balance"
            >
              {description}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
          <button
            type="button"
            disabled={loading}
            onClick={onCancel}
            className="h-10 px-4 rounded-xl border border-[#dcdcdc] bg-white hover:border-[#121212] text-xs font-bold text-neutral-700 hover:text-[#121212] transition cursor-pointer disabled:opacity-50"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={onConfirm}
            className="h-10 px-4 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold transition cursor-pointer disabled:opacity-60"
          >
            {loading ? 'Eliminando...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};
