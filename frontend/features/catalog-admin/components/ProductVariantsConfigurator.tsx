'use client';

import React from 'react';
import { Check, Palette, Scissors } from 'lucide-react';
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
  disabled = false,
}) => {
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
    } else {
      onChangeColorVariants([...colorVariants, { colorId, imageUrl: '', galleryImages: [] }]);
    }
  };

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <label className="text-[11px] uppercase tracking-wider font-semibold text-neutral-700 inline-flex items-center gap-1.5">
            <Scissors className="w-3.5 h-3.5 text-[#9A7634]" />
            <span>Cortes * ({selectedCutIds.length})</span>
          </label>
          <button
            type="button"
            disabled={disabled || cuts.length === 0}
            onClick={handleSelectAllPoloCuts}
            className="text-[10px] font-bold uppercase tracking-wider text-[#9A7634] hover:text-[#121212] underline underline-offset-4 cursor-pointer disabled:opacity-50"
          >
            Todos los polos
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {cuts.map((cut) => {
            const active = selectedCutIds.includes(cut.id);
            return (
              <button
                key={cut.id}
                type="button"
                disabled={disabled}
                onClick={() => toggleCut(cut.id)}
                className={`h-8 px-3 rounded-full border text-[11px] inline-flex items-center gap-1.5 transition cursor-pointer ${
                  active
                    ? 'border-[#121212] bg-[#121212] text-white font-semibold'
                    : 'border-[#dcdcdc] bg-white text-neutral-700 hover:border-[#121212]'
                }`}
              >
                <span>{cut.name}</span>
                <span className={active ? 'text-[#E6C987]' : 'text-neutral-400'}>
                  {cut.grammageGsm}g
                </span>
                {active && <Check className="w-3 h-3 text-[#E6C987] shrink-0" />}
              </button>
            );
          })}
        </div>
        {cutsError && <p className="text-[11px] text-red-600 font-semibold">{cutsError}</p>}
      </div>

      <div className="space-y-2">
        <label className="text-[11px] uppercase tracking-wider font-semibold text-neutral-700 inline-flex items-center gap-1.5">
          <Palette className="w-3.5 h-3.5 text-[#9A7634]" />
          <span>Colores * ({colorVariants.length})</span>
        </label>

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
                    : 'border-[#dcdcdc] bg-white text-neutral-700 hover:border-[#121212]'
                }`}
              >
                <span
                  className="w-3 h-3 rounded-full border border-black/15 shrink-0"
                  style={{ backgroundColor: c.hexCode }}
                />
                <span>{c.name}</span>
                {active && <Check className="w-3 h-3 text-[#E6C987]" />}
              </button>
            );
          })}
        </div>
        {colorsError && <p className="text-[11px] text-red-600 font-semibold">{colorsError}</p>}
      </div>
    </div>
  );
};
