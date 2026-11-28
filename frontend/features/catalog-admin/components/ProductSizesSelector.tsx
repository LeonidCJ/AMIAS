import React from 'react';
import { CheckSquare, Square, Maximize2 } from 'lucide-react';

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
    <div className="space-y-1.5 pt-1">
      <label className="text-[11px] uppercase tracking-wider font-semibold text-neutral-700 flex items-center gap-1.5">
        <Maximize2 className="w-3.5 h-3.5 text-neutral-500" />
        <span>Tallas Activas Autorizadas *</span>
      </label>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {sizes.map((size) => {
          const isSelected = selectedSizeIds.includes(size.id);
          return (
            <button
              type="button"
              key={size.id}
              onClick={() => onToggleSize(size.id)}
              className={`flex items-center gap-2 p-2.5 border text-xs cursor-pointer transition select-none rounded-xl ${
                isSelected
                  ? 'border-[#121212] bg-[#121212] text-white font-bold'
                  : 'border-[#e8e8e8] text-neutral-700 hover:border-neutral-400 bg-neutral-50'
              }`}
            >
              {isSelected ? (
                <CheckSquare className="w-4 h-4 text-white shrink-0" />
              ) : (
                <Square className="w-4 h-4 text-neutral-400 shrink-0" />
              )}
              <div className="text-left">
                <span className="block font-mono leading-none">Talla {size.label}</span>
                <span className="text-[10px] opacity-75 font-mono">
                  {size.chestCm}×{size.lengthCm}cm
                </span>
              </div>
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
