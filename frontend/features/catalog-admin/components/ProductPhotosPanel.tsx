'use client';

import React, { useMemo, useState } from 'react';
import { AlertCircle, Layers } from 'lucide-react';
import { ProductMultiImagePicker } from './ProductMultiImagePicker';
import {
  ColorVariantFormValue,
  TextileColorOption,
} from '../schemas/product-form.schema';

interface ProductPhotosPanelProps {
  colors: TextileColorOption[];
  colorVariants: ColorVariantFormValue[];
  onChangeColorVariants: (nextVariants: ColorVariantFormValue[]) => void;
  referenceImages: string[];
  onChangeReferenceImages: (images: string[]) => void;
  photosError?: string;
}

function getVariantImages(variant: ColorVariantFormValue): string[] {
  if (variant.galleryImages && variant.galleryImages.length > 0) {
    return variant.galleryImages;
  }
  return variant.imageUrl ? [variant.imageUrl] : [];
}

export const ProductPhotosPanel: React.FC<ProductPhotosPanelProps> = ({
  colors,
  colorVariants,
  onChangeColorVariants,
  referenceImages,
  onChangeReferenceImages,
  photosError,
}) => {
  const [selectedTarget, setSelectedTarget] = useState<string>('general');

  const activeTarget = useMemo(() => {
    if (selectedTarget === 'general') return 'general';
    const exists = colorVariants.some((v) => v.colorId === selectedTarget);
    return exists ? selectedTarget : 'general';
  }, [colorVariants, selectedTarget]);

  const activeVariant =
    activeTarget === 'general'
      ? null
      : colorVariants.find((v) => v.colorId === activeTarget) || null;
  const activeColorMeta = activeVariant
    ? colors.find((c) => c.id === activeVariant.colorId)
    : null;

  const updateVariantImages = (colorId: string, nextImages: string[]) => {
    onChangeColorVariants(
      colorVariants.map((v) =>
        v.colorId === colorId
          ? { ...v, imageUrl: nextImages[0] || '', galleryImages: nextImages }
          : v,
      ),
    );
  };

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <span className="text-[11px] uppercase tracking-wider font-semibold text-neutral-600 block">
          Galería por destino
        </span>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSelectedTarget('general')}
            className={`h-8 px-3 rounded-full border text-[11px] inline-flex items-center gap-1.5 transition cursor-pointer ${
              activeTarget === 'general'
                ? 'border-[#121212] bg-[#121212] text-white font-semibold'
                : 'border-[#dcdcdc] bg-white text-neutral-700 hover:border-[#121212]'
            }`}
          >
            <Layers className="w-3 h-3 text-[#C9A45C]" />
            <span>General</span>
            <span
              className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono ${
                activeTarget === 'general'
                  ? 'bg-white/15 text-[#E6C987]'
                  : 'bg-neutral-100 text-neutral-500'
              }`}
            >
              {referenceImages.length}
            </span>
          </button>

          {colorVariants.map((variant) => {
            const meta = colors.find((c) => c.id === variant.colorId);
            const count = getVariantImages(variant).length;
            const isSelected = activeTarget === variant.colorId;
            return (
              <button
                key={variant.colorId}
                type="button"
                onClick={() => setSelectedTarget(variant.colorId)}
                className={`h-8 px-3 rounded-full border text-[11px] inline-flex items-center gap-1.5 transition cursor-pointer ${
                  isSelected
                    ? 'border-[#121212] bg-[#121212] text-white font-semibold'
                    : 'border-[#dcdcdc] bg-white text-neutral-700 hover:border-[#121212]'
                }`}
              >
                <span
                  className="w-3 h-3 rounded-full border border-black/15 shrink-0"
                  style={{ backgroundColor: meta?.hexCode || '#121212' }}
                />
                <span>{meta?.name || 'Color'}</span>
                <span
                  className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono ${
                    isSelected
                      ? 'bg-white/15 text-[#E6C987]'
                      : count > 0
                        ? 'bg-amber-50 text-[#9A7634]'
                        : 'bg-neutral-100 text-neutral-400'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="p-4 rounded-2xl border border-[#e8e8e8] bg-[#fafafa]">
        {activeTarget === 'general' || !activeVariant ? (
          <ProductMultiImagePicker
            label="Fotos generales"
            images={referenceImages}
            onChange={onChangeReferenceImages}
            maxImages={15}
            helperText="Se muestran en la portada y en los colores que no tengan fotos propias."
          />
        ) : (
          <ProductMultiImagePicker
            label={`Fotos de ${activeColorMeta?.name || 'este color'}`}
            images={getVariantImages(activeVariant)}
            onChange={(nextImgs) => updateVariantImages(activeVariant.colorId, nextImgs)}
            maxImages={12}
            helperText={
              getVariantImages(activeVariant).length === 0
                ? 'Opcional: si lo dejas vacío, este color mostrará las fotos generales.'
                : undefined
            }
          />
        )}
      </div>

      {photosError && (
        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
          <span>{photosError}</span>
        </div>
      )}
    </div>
  );
};
