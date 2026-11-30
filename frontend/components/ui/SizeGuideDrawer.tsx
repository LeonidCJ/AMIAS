'use client';

import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { AboutSizeChartSection } from '../../features/about/components/AboutSizeChartSection';
import { resolveCutFitKey } from '../../features/about/data/size-chart.data';

interface SizeGuideDrawerProps {
  open: boolean;
  initialCutName?: string | null;
  onClose: () => void;
}

export const SizeGuideDrawer: React.FC<SizeGuideDrawerProps> = ({
  open,
  initialCutName,
  onClose,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open || typeof document === 'undefined') return null;

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Guía oficial de tallas"
    >
      <div
        className="w-full max-w-xl bg-white h-full overflow-y-auto shadow-2xl border-l border-[#e5e5e5] flex flex-col justify-between p-6 sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="space-y-6">
          <div className="flex items-center justify-between border-b border-[#f0f0f0] pb-4">
            <div>
              <span className="text-[10px] font-mono uppercase tracking-[0.18em] text-[#9A7634] font-bold block">
                SIN SALIR DE TU COMPRA
              </span>
              <h3 className="font-display text-lg font-semibold text-[#121212]">
                Guía de Tallas AMIAS
              </h3>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar guía de tallas"
              className="w-9 h-9 rounded-full border border-[#e5e5e5] flex items-center justify-center text-neutral-500 hover:text-[#121212] hover:border-[#121212] transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <AboutSizeChartSection
            compact
            initialCutKey={resolveCutFitKey(initialCutName)}
          />
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-6 w-full h-11 rounded-full bg-[#121212] text-[#E6C987] text-xs font-bold uppercase tracking-wider cursor-pointer hover:bg-neutral-800 transition"
        >
          Continuar con mi compra
        </button>
      </div>
    </div>,
    document.body,
  );
};
