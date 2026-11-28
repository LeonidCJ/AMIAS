'use client';

import React from 'react';
import { TextileColorOption } from '../schemas/product-form.schema';

export interface ProductColorSelectProps {
  colors: TextileColorOption[];
  value: string;
  onChange: (colorId: string) => void;
  disabled?: boolean;
  errorMessage?: string;
}

export const ProductColorSelect: React.FC<ProductColorSelectProps> = ({
  colors,
  value,
  onChange,
  disabled = false,
  errorMessage,
}) => {
  const activeColor = colors.find((c) => c.id === value);

  return (
    <div className="space-y-1">
      <label className="block text-[11px] uppercase tracking-wider font-semibold text-neutral-700">
        Color Textil Base *
      </label>
      <div className="relative flex items-center">
        <span
          aria-hidden="true"
          className="w-4 h-4 rounded-full border border-neutral-300 shadow-2xs absolute left-3 pointer-events-none shrink-0"
          style={{ backgroundColor: activeColor?.hexCode || '#e5e5e5' }}
        />
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled}
          className="w-full pl-9 pr-3.5 py-2.5 border border-[#cccccc] rounded-xl bg-white text-xs font-semibold text-[#121212] focus:outline-none focus:border-[#121212] cursor-pointer"
        >
          <option value="">-- Seleccionar Color --</option>
          {colors.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>
      {errorMessage && <p className="text-[11px] text-red-600 font-semibold">{errorMessage}</p>}
    </div>
  );
};
