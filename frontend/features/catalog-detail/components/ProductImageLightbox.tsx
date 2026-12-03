'use client';

import React, { useEffect } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { BrandImage } from '../../../components/ui/BrandImage';

export interface LightboxSlide {
  colorId: string;
  imageUrl: string;
  label: string;
}

interface ProductImageLightboxProps {
  open: boolean;
  productName: string;
  slides: LightboxSlide[];
  activeColorId: string;
  onSelectColorId: (colorId: string) => void;
  onClose: () => void;
}

export const ProductImageLightbox: React.FC<ProductImageLightboxProps> = ({
  open,
  productName,
  slides,
  activeColorId,
  onSelectColorId,
  onClose,
}) => {
  const activeIdx = Math.max(
    0,
    slides.findIndex((s) => s.colorId === activeColorId),
  );
  const current = slides[activeIdx] || slides[0];

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (slides.length > 1 && e.key === 'ArrowRight') {
        const next = slides[(activeIdx + 1) % slides.length];
        if (next) onSelectColorId(next.colorId);
      }
      if (slides.length > 1 && e.key === 'ArrowLeft') {
        const prev = slides[(activeIdx - 1 + slides.length) % slides.length];
        if (prev) onSelectColorId(prev.colorId);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, activeIdx, slides, onClose, onSelectColorId]);

  if (!open || !current) return null;

  const goPrev = () => {
    const prev = slides[(activeIdx - 1 + slides.length) % slides.length];
    if (prev) onSelectColorId(prev.colorId);
  };

  const goNext = () => {
    const next = slides[(activeIdx + 1) % slides.length];
    if (next) onSelectColorId(next.colorId);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 sm:p-8"
      role="dialog"
      aria-modal="true"
      aria-label={`Vista ampliada de ${productName}`}
      onClick={onClose}
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Cerrar vista ampliada"
        className="absolute top-4 right-4 sm:top-6 sm:right-6 z-20 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-white flex items-center justify-center transition cursor-pointer"
      >
        <X className="w-5 h-5" />
      </button>

      {slides.length > 1 && (
        <>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              goPrev();
            }}
            aria-label="Color anterior"
            className="absolute left-3 sm:left-6 z-20 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-white flex items-center justify-center transition cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              goNext();
            }}
            aria-label="Siguiente color"
            className="absolute right-3 sm:right-6 z-20 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-white flex items-center justify-center transition cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </>
      )}

      <div
        className="relative w-full max-w-2xl flex flex-col items-center gap-3"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative w-full aspect-[4/5] max-h-[80vh] rounded-2xl overflow-hidden bg-[#141414] border border-white/15 shadow-2xl">
          <BrandImage
            src={current.imageUrl}
            alt={`${productName} · ${current.label}`}
            fill
            sizes="(max-width: 768px) 95vw, 680px"
            className="object-contain"
          />
        </div>
        <div className="flex items-center gap-2 text-xs text-neutral-300">
          <span className="font-semibold text-white">{productName}</span>
          <span className="text-neutral-500">·</span>
          <span className="text-[#E6C987]">{current.label}</span>
          {slides.length > 1 && (
            <span className="text-[11px] font-mono text-neutral-400">
              ({activeIdx + 1}/{slides.length})
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
