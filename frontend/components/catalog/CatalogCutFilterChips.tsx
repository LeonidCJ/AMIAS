'use client';

import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpDown, Check, ChevronDown, Scissors } from 'lucide-react';

export type CatalogCutFilterKey = 'all' | 'boxy' | 'oversize' | 'regular';
export type CatalogSortKey = 'featured' | 'price_asc' | 'price_desc' | 'discount';

const CUT_OPTIONS: { key: CatalogCutFilterKey; label: string }[] = [
  { key: 'all', label: 'Todos los cortes' },
  { key: 'boxy', label: 'Boxy Fit' },
  { key: 'oversize', label: 'Oversize' },
  { key: 'regular', label: 'Regular' },
];

const SORT_OPTIONS: { key: CatalogSortKey; label: string }[] = [
  { key: 'featured', label: 'Destacados' },
  { key: 'price_asc', label: 'Menor precio' },
  { key: 'price_desc', label: 'Mayor precio' },
  { key: 'discount', label: 'Mayor descuento' },
];

function useDismissibleMenu(
  ref: React.RefObject<HTMLDivElement | null>,
  onClose: () => void,
) {
  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [ref, onClose]);
}

interface CatalogCutDropdownProps {
  activeCutKey: CatalogCutFilterKey;
  counts: Record<CatalogCutFilterKey, number>;
  onSelectCut: (key: CatalogCutFilterKey) => void;
}

export const CatalogCutDropdown: React.FC<CatalogCutDropdownProps> = ({
  activeCutKey,
  counts,
  onSelectCut,
}) => {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);
  useDismissibleMenu(menuRef, () => setOpen(false));

  const visibleCuts = CUT_OPTIONS.filter(
    (opt) => opt.key === 'all' || counts[opt.key] > 0 || activeCutKey === opt.key,
  );
  if (visibleCuts.length <= 1) return null;

  const activeLabel =
    activeCutKey === 'all'
      ? 'Corte'
      : CUT_OPTIONS.find((opt) => opt.key === activeCutKey)?.label || 'Corte';

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        aria-label="Filtrar por corte"
        aria-expanded={open}
        aria-haspopup="listbox"
        onClick={() => setOpen((prev) => !prev)}
        className={`h-8 sm:h-9 px-3 sm:px-3.5 rounded-full border transition inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
          activeCutKey !== 'all' || open
            ? 'border-[#C9A45C] bg-[#121212] text-[#E6C987]'
            : 'border-[#e5e5e5] bg-[#fafafa] text-[#121212] hover:border-[#121212]'
        }`}
      >
        <Scissors className="w-3 h-3 shrink-0" />
        <span>{activeLabel}</span>
        <ChevronDown
          className={`w-3.5 h-3.5 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label="Cortes disponibles"
          className="absolute left-0 mt-2 w-52 max-w-[calc(100vw-2rem)] bg-white border border-[#d4d4d4] rounded-2xl shadow-xl z-40 overflow-hidden py-1"
        >
          {visibleCuts.map((opt) => {
            const selected = opt.key === activeCutKey;
            return (
              <button
                key={opt.key}
                type="button"
                role="option"
                aria-selected={selected}
                onClick={() => {
                  onSelectCut(opt.key);
                  setOpen(false);
                }}
                className={`w-full text-left px-3.5 py-2 text-xs flex items-center justify-between gap-2 hover:bg-[#fafafa] transition cursor-pointer ${
                  selected ? 'font-bold text-[#9A7634] bg-amber-50/40' : 'font-medium text-[#121212]'
                }`}
              >
                <span>
                  {opt.label}
                  {opt.key !== 'all' ? ` (${counts[opt.key]})` : ''}
                </span>
                {selected && <Check className="w-3.5 h-3.5 shrink-0 text-[#9A7634]" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

interface CatalogSortDropdownProps {
  sortKey: CatalogSortKey;
  onChangeSort: (key: CatalogSortKey) => void;
}

export const CatalogSortDropdown: React.FC<CatalogSortDropdownProps> = ({
  sortKey,
  onChangeSort,
}) => {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);
  useDismissibleMenu(menuRef, () => setOpen(false));

  const activeLabel =
    sortKey === 'featured'
      ? 'Orden'
      : SORT_OPTIONS.find((opt) => opt.key === sortKey)?.label || 'Orden';

  return (
    <div ref={menuRef} className="relative shrink-0">
      <button
        type="button"
        aria-label="Ordenar prendas"
        aria-expanded={open}
        aria-haspopup="listbox"
        onClick={() => setOpen((prev) => !prev)}
        className={`h-8 sm:h-9 px-3 sm:px-3.5 rounded-full border text-[11px] sm:text-xs font-semibold inline-flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap ${
          sortKey !== 'featured' || open
            ? 'border-[#C9A45C] bg-[#121212] text-[#E6C987]'
            : 'border-[#e5e5e5] bg-white text-[#121212] hover:border-[#121212]'
        }`}
      >
        <ArrowUpDown className="w-3 h-3 shrink-0" />
        <span>{activeLabel}</span>
        <ChevronDown
          className={`w-3.5 h-3.5 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label="Opciones de ordenamiento"
          className="absolute left-0 lg:left-auto lg:right-0 mt-2 w-48 max-w-[calc(100vw-2rem)] bg-white border border-[#d4d4d4] rounded-2xl shadow-xl z-40 overflow-hidden py-1"
        >
          {SORT_OPTIONS.map((opt) => {
            const selected = opt.key === sortKey;
            return (
              <button
                key={opt.key}
                type="button"
                role="option"
                aria-selected={selected}
                onClick={() => {
                  onChangeSort(opt.key);
                  setOpen(false);
                }}
                className={`w-full text-left px-3.5 py-2 text-xs flex items-center justify-between gap-2 hover:bg-[#fafafa] transition cursor-pointer ${
                  selected ? 'font-bold text-[#9A7634] bg-amber-50/40' : 'font-medium text-[#121212]'
                }`}
              >
                <span>{opt.label}</span>
                {selected && <Check className="w-3.5 h-3.5 shrink-0 text-[#9A7634]" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
