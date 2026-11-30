'use client';

import React, { useState } from 'react';
import { Check, ChevronDown, ChevronUp, Palette, Scissors, Trash2 } from 'lucide-react';
import { ProductImagePicker } from './ProductImagePicker';
import {
  ColorVariantFormValue,
  TextileColorOption,
  TextileCutOption,
} from '../schemas/product-form.schema';

interface ProductVariantsConfiguratorProps {
  cuts: TextileCutOption[];
  selectedCutIds: string[];
  onChangeCutIds: (nextCutIds: string[]) => void;
  cutsError?: string;
  colors: TextileColorOption[];
  colorVariants: ColorVariantFormValue[];
  onChangeColorVariants: (nextVariants: ColorVariantFormValue[]) => void;
  colorsError?: string;
  referenceImageUrl: string;
  onChangeReferenceImageUrl: (url: string) => void;
  disabled?: boolean;
}

export const ProductVariantsConfigurator: React.FC<ProductVariantsConfiguratorProps> = ({
  cuts,
  selectedCutIds,
  onChangeCutIds,
  cutsError,
  colors,
  colorVariants,
  onChangeColorVariants,
  colorsError,
  referenceImageUrl,
  onChangeReferenceImageUrl,
  disabled = false,
}) => {
  const [expandedColorIds, setExpandedColorIds] = useState<string[]>(() =>
    colorVariants.filter((v) => Boolean(v.imageUrl)).map((v) => v.colorId),
  );

  const toggleCut = (cutId: string) => {
    const exists = selectedCutIds.includes(cutId);
    onChangeCutIds(
      exists ? selectedCutIds.filter((id) => id !== cutId) : [...selectedCutIds, cutId],
    );
  };

  const handleSelectAllPoloCuts = () => {
    const poloCuts = cuts.filter((c) => !c.name.toLowerCase().includes('hoodie'));
    onChangeCutIds((poloCuts.length > 0 ? poloCuts : cuts).map((c) => c.id));
  };

  const toggleColor = (colorId: string) => {
    const exists = colorVariants.some((v) => v.colorId === colorId);
    if (exists) {
      onChangeColorVariants(colorVariants.filter((v) => v.colorId !== colorId));
      setExpandedColorIds((prev) => prev.filter((id) => id !== colorId));
    } else {
      onChangeColorVariants([...colorVariants, { colorId, imageUrl: '' }]);
    }
  };

  const updateVariantImage = (colorId: string, imageUrl: string) => {
    onChangeColorVariants(
      colorVariants.map((v) => (v.colorId === colorId ? { ...v, imageUrl } : v)),
    );
  };

  const toggleColorImageEditor = (colorId: string) => {
    setExpandedColorIds((prev) =>
      prev.includes(colorId) ? prev.filter((id) => id !== colorId) : [...prev, colorId],
    );
  };

  return (
    <div className="space-y-4">
      <div className="p-4 rounded-2xl border border-[#e8e8e8] bg-[#fafafa] space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label className="text-[11px] uppercase tracking-wider font-semibold text-neutral-800 inline-flex items-center gap-1.5">
            <Scissors className="w-3.5 h-3.5 text-[#9A7634]" />
            <span>Cortes / Siluetas Disponibles * ({selectedCutIds.length})</span>
          </label>
          <button
            type="button"
            disabled={disabled || cuts.length === 0}
            onClick={handleSelectAllPoloCuts}
            className="text-[10px] font-bold uppercase tracking-wider text-[#9A7634] hover:text-[#121212] underline underline-offset-4 cursor-pointer disabled:opacity-50"
          >
            Seleccionar todos los cortes de polo
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {cuts.map((cut) => {
            const active = selectedCutIds.includes(cut.id);
            return (
              <button
                key={cut.id}
                type="button"
                disabled={disabled}
                onClick={() => toggleCut(cut.id)}
                className={`px-3 py-2 rounded-xl border text-left text-xs flex items-center justify-between gap-2 transition cursor-pointer ${
                  active
                    ? 'border-[#121212] bg-[#121212] text-white font-semibold shadow-2xs'
                    : 'border-[#dcdcdc] bg-white text-neutral-700 hover:border-[#121212]'
                }`}
              >
                <span className="truncate">
                  {cut.name}{' '}
                  <span className={active ? 'text-[#E6C987]' : 'text-neutral-400'}>
                    ({cut.grammageGsm}g)
                  </span>
                </span>
                {active && <Check className="w-3.5 h-3.5 text-[#E6C987] shrink-0" />}
              </button>
            );
          })}
        </div>
        {cutsError && <p className="text-[11px] text-red-600 font-semibold">{cutsError}</p>}
      </div>

      <div className="p-4 rounded-2xl border border-[#e8e8e8] bg-[#fafafa] space-y-2">
        <ProductImagePicker value={referenceImageUrl} onChange={onChangeReferenceImageUrl} />
        <p className="text-[11px] text-neutral-500">
          Foto de referencia única del modelo: todos los colores sin foto propia usarán automáticamente esta imagen.
        </p>
      </div>

      <div className="p-4 rounded-2xl border border-[#e8e8e8] bg-[#fafafa] space-y-3">
        <div className="space-y-0.5">
          <label className="text-[11px] uppercase tracking-wider font-semibold text-neutral-800 inline-flex items-center gap-1.5">
            <Palette className="w-3.5 h-3.5 text-[#9A7634]" />
            <span>Colores Disponibles * ({colorVariants.length})</span>
          </label>
          <p className="text-[11px] text-neutral-500">
            Mismo precio base para todos los colores y cortes. Si lo deseas, puedes añadir una foto específica por cada color.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {colors.map((c) => {
            const active = colorVariants.some((v) => v.colorId === c.id);
            return (
              <button
                key={c.id}
                type="button"
                disabled={disabled}
                onClick={() => toggleColor(c.id)}
                className={`h-8 px-3 rounded-full border text-[11px] inline-flex items-center gap-2 transition cursor-pointer ${
                  active
                    ? 'border-[#121212] bg-[#121212] text-white font-bold'
                    : 'border-[#d4d4d4] bg-white text-neutral-700 hover:border-[#121212]'
                }`}
              >
                <span className="w-3 h-3 rounded-full border border-black/15 shrink-0" style={{ backgroundColor: c.hexCode }} />
                <span>{c.name}</span>
                {active && <Check className="w-3 h-3 text-[#E6C987]" />}
              </button>
            );
          })}
        </div>
        {colorsError && <p className="text-[11px] text-red-600 font-semibold">{colorsError}</p>}

        {colorVariants.length > 0 && (
          <div className="space-y-2 pt-1">
            {colorVariants.map((variant) => {
              const colorMeta = colors.find((c) => c.id === variant.colorId);
              const isExpanded = expandedColorIds.includes(variant.colorId) || Boolean(variant.imageUrl);
              return (
                <div key={variant.colorId} className="p-3 rounded-xl border border-[#e0e0e0] bg-white space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-neutral-300 shrink-0"
                        style={{ backgroundColor: colorMeta?.hexCode || '#121212' }}
                      />
                      <span className="text-xs font-bold text-[#121212]">{colorMeta?.name || 'Color'}</span>
                      {!variant.imageUrl && (
                        <span className="text-[10px] text-neutral-400 font-mono">
                          (Usa foto de referencia)
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => toggleColorImageEditor(variant.colorId)}
                        className="px-2.5 py-1 rounded-lg border border-[#e2e2e2] hover:border-[#121212] text-[10px] font-semibold text-neutral-700 inline-flex items-center gap-1 cursor-pointer"
                      >
                        <span>{isExpanded ? 'Ocultar foto propia' : '+ Foto de este color'}</span>
                        {isExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                      </button>

                      {colorVariants.length > 1 && (
                        <button
                          type="button"
                          onClick={() => toggleColor(variant.colorId)}
                          className="text-neutral-400 hover:text-red-600 p-1 cursor-pointer"
                          title="Quitar color"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  {isExpanded && (
                    <ProductImagePicker
                      value={variant.imageUrl || ''}
                      onChange={(nextUrl) => updateVariantImage(variant.colorId, nextUrl)}
                    />
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
