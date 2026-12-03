'use client';

import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, ZoomIn } from 'lucide-react';
import { BrandImage } from '../../../components/ui/BrandImage';
import { ChristmasCardCornerHolly } from '../../../components/holiday/ChristmasDecor';
import { GarmentVectorPreview } from './GarmentVectorPreview';
import type { GallerySlide } from '../../../lib/utils/product-gallery';

interface GarmentGalleryColumnProps {
  productName: string;
  slides: GallerySlide[];
  activePhotoIdx: number;
  fallbackColorName?: string;
  fallbackColorHex?: string;
  onSelectPhotoIdx: (idx: number) => void;
  onOpenLightbox?: () => void;
}

export const GarmentGalleryColumn: React.FC<GarmentGalleryColumnProps> = ({
  productName,
  slides,
  activePhotoIdx,
  fallbackColorName = 'Edición Oficial',
  fallbackColorHex = '#121212',
  onSelectPhotoIdx,
  onOpenLightbox,
}) => {
  const [imgBroken, setImgBroken] = useState(false);

  const safeIdx = slides.length > 0 ? Math.min(Math.max(0, activePhotoIdx), slides.length - 1) : 0;
  const currentSlide = slides[safeIdx];
  const displayImage = currentSlide?.imageUrl || null;

  useEffect(() => {
    setImgBroken(false);
  }, [displayImage]);

  return (
    <div className="lg:col-span-6 space-y-3">
      {displayImage && !imgBroken ? (
        <div className="relative group">
          <ChristmasCardCornerHolly />
          <button
            type="button"
            onClick={onOpenLightbox}
            aria-label="Ampliar fotografía de la prenda"
            className="relative block w-full aspect-[4/5] max-h-[460px] rounded-2xl overflow-hidden bg-[#171717] border border-white/10 group-hover:border-[#E6C987]/50 transition cursor-zoom-in text-left"
          >
            <BrandImage
              src={displayImage}
              alt=""
              fill
              sizes="64px"
              aria-hidden="true"
              className="object-cover scale-110 blur-2xl opacity-30 pointer-events-none select-none"
            />
            <BrandImage
              src={displayImage}
              alt={`${productName}${currentSlide?.label ? ` · ${currentSlide.label}` : ''}`}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              onError={() => setImgBroken(true)}
              className="object-contain transition duration-300 group-hover:scale-[1.02]"
            />
            {slides.length > 1 && (
              <span className="absolute bottom-3 left-3 z-10 px-2.5 py-1 rounded-full bg-black/70 backdrop-blur-sm border border-white/15 text-[10px] font-mono font-bold text-white/90">
                {safeIdx + 1} / {slides.length}
              </span>
            )}
            {onOpenLightbox && (
              <span className="absolute bottom-3 right-3 z-10 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/70 backdrop-blur-sm border border-white/15 text-[10px] font-semibold uppercase tracking-wider text-white/90 group-hover:bg-[#E6C987] group-hover:text-[#121212] transition">
                <ZoomIn className="w-3.5 h-3.5" />
                <span>Ampliar</span>
              </span>
            )}
          </button>

          {slides.length > 1 && (
            <>
              <button
                type="button"
                aria-label="Foto anterior"
                onClick={() => onSelectPhotoIdx((safeIdx - 1 + slides.length) % slides.length)}
                className="absolute left-2.5 top-1/2 -translate-y-1/2 z-10 w-8 h-8 rounded-full bg-black/65 hover:bg-[#E6C987] text-white hover:text-[#121212] border border-white/15 flex items-center justify-center transition cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                aria-label="Foto siguiente"
                onClick={() => onSelectPhotoIdx((safeIdx + 1) % slides.length)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 z-10 w-8 h-8 rounded-full bg-black/65 hover:bg-[#E6C987] text-white hover:text-[#121212] border border-white/15 flex items-center justify-center transition cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </>
          )}
        </div>
      ) : (
        <GarmentVectorPreview
          selectedColor={{ name: fallbackColorName, hex: fallbackColorHex }}
        />
      )}

      {slides.length > 1 && (
        <div className="flex flex-nowrap items-center gap-2 pt-0.5 pb-1.5 overflow-x-auto">
          {slides.map((slide, idx) => {
            const isSelected = idx === safeIdx;
            return (
              <button
                key={`${idx}-${slide.imageUrl.slice(0, 40)}`}
                type="button"
                onClick={() => onSelectPhotoIdx(idx)}
                className={`relative w-12 h-14 sm:w-14 sm:h-16 rounded-xl overflow-hidden border shrink-0 transition cursor-pointer bg-[#171717] ${
                  isSelected ? 'border-[#E6C987] ring-1 ring-[#E6C987]' : 'border-white/15 opacity-70 hover:opacity-100'
                }`}
                title={`${slide.label} (${idx + 1}/${slides.length})`}
              >
                <BrandImage
                  src={slide.imageUrl}
                  alt={`${productName} · ${slide.label} ${idx + 1}`}
                  fill
                  sizes="64px"
                  className="object-contain"
                />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
