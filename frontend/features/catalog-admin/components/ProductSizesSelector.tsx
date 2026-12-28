import React from 'react';
import { Check, Maximize2 } from 'lucide-react';

export interface TextileSizeOption {
  id: string;
  label: string;
  chestCm: number;
  lengthCm: number;
}

interface ProductSizesSelectorProps {
  sizes: TextileSizeOption[];
  selectedSizeIds: string[];
  onToggleSize: (sizeId: string) => void;
  errorMessage?: string;
}

export const ProductSizesSelector: React.FC<ProductSizesSelectorProps> = ({
  sizes,
  selectedSizeIds,
  onToggleSize,
  errorMessage,
}) => {
  return (
    <div className="space-y-2">
      <label className="text-[11px] uppercase tracking-wider font-semibold text-neutral-700 inline-flex items-center gap-1.5">
        <Maximize2 className="w-3.5 h-3.5 text-[#9A7634]" />
        <span>Tallas *</span>
      </label>
      <div className="flex flex-wrap gap-2">
        {sizes.map((size) => {
          const isSelected = selectedSizeIds.includes(size.id);
          return (
            <button
              type="button"
              key={size.id}
              onClick={() => onToggleSize(size.id)}
              className={`h-8 min-w-[54px] px-3 rounded-full border text-xs font-mono inline-flex items-center justify-center gap-1.5 cursor-pointer transition select-none ${
                isSelected
                  ? 'border-[#121212] bg-[#121212] text-white font-bold'
                  : 'border-[#dcdcdc] bg-white text-neutral-700 hover:border-[#121212]'
              }`}
            >
              <span>{size.label}</span>
              {isSelected && <Check className="w-3 h-3 text-[#E6C987] shrink-0" />}
            </button>
          );
        })}
      </div>
      {errorMessage && (
        <p className="text-[11px] text-red-600 font-semibold">{errorMessage}</p>
      )}
    </div>
  );
};
