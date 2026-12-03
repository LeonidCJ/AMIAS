'use client';

import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpDown, Check, ChevronDown, Scissors } from 'lucide-react';

export type CatalogCutFilterKey = 'all' | 'boxy' | 'oversize' | 'regular';
export type CatalogSortKey = 'featured' | 'price_asc' | 'price_desc' | 'discount';

const CUT_CHIPS: { key: CatalogCutFilterKey; label: string }[] = [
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

interface CatalogCutFilterChipsProps {
  activeCutKey: CatalogCutFilterKey;
  counts: Record<CatalogCutFilterKey, number>;
  sortKey: CatalogSortKey;
  onSelectCut: (key: CatalogCutFilterKey) => void;
  onChangeSort: (key: CatalogSortKey) => void;
}

export const CatalogCutFilterChips: React.FC<CatalogCutFilterChipsProps> = ({
  activeCutKey,
  counts,
  sortKey,
  onSelectCut,
  onChangeSort,
}) => {
  const [sortOpen, setSortOpen] = useState(false);
  const sortRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (sortRef.current && !sortRef.current.contains(e.target as Node)) {
        setSortOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSortOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  const activeSortLabel =
    SORT_OPTIONS.find((opt) => opt.key === sortKey)?.label || 'Destacados';

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
      <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
        <span className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-[0.16em] text-neutral-400 font-semibold pr-1">
          <Scissors className="w-3 h-3 text-[#9A7634]" />
          <span>Corte</span>
        </span>

        {CUT_CHIPS.map((chip) => {
          const active = activeCutKey === chip.key;
          if (chip.key !== 'all' && counts[chip.key] === 0 && !active) return null;
          return (
            <button
              key={chip.key}
              type="button"
              onClick={() => onSelectCut(chip.key)}
              className={`h-8 px-3 rounded-full border text-[11px] font-semibold transition cursor-pointer whitespace-nowrap ${
                active
                  ? 'border-[#C9A45C] bg-[#121212] text-[#E6C987]'
                  : 'border-[#e5e5e5] bg-[#fafafa] text-neutral-600 hover:border-[#121212] hover:text-[#121212]'
              }`}
            >
              {chip.key === 'all' ? (
                <>
                  <span className="sm:hidden">Todos</span>
                  <span className="hidden sm:inline">{chip.label}</span>
                </>
              ) : (
                `${chip.label} (${counts[chip.key]})`
              )}
            </button>
          );
        })}
      </div>

      <div
        ref={sortRef}
        className="relative flex items-center justify-between sm:justify-end gap-2 w-full sm:w-auto pt-2 sm:pt-0 border-t border-[#f2f2f2] sm:border-t-0 shrink-0"
      >
        <span className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-[0.16em] text-neutral-400 font-semibold">
          <ArrowUpDown className="w-3 h-3 text-[#9A7634]" />
          <span>Orden</span>
        </span>

        <button
          type="button"
          aria-label="Ordenar prendas"
          aria-expanded={sortOpen}
          aria-haspopup="listbox"
          onClick={() => setSortOpen((prev) => !prev)}
          className={`h-8 px-3.5 rounded-full border text-[11px] font-semibold inline-flex items-center gap-2 transition cursor-pointer whitespace-nowrap ${
            sortKey !== 'featured' || sortOpen
              ? 'border-[#C9A45C] bg-[#121212] text-[#E6C987]'
              : 'border-[#e5e5e5] bg-white text-[#121212] hover:border-[#121212]'
          }`}
        >
          <span>{activeSortLabel}</span>
          <ChevronDown
            className={`w-3.5 h-3.5 shrink-0 transition-transform ${sortOpen ? 'rotate-180' : ''}`}
          />
        </button>

        {sortOpen && (
          <div
            role="listbox"
            aria-label="Opciones de ordenamiento"
            className="absolute right-0 top-10 sm:top-10 w-48 max-w-[calc(100vw-2rem)] bg-white border border-[#d4d4d4] rounded-2xl shadow-xl z-40 overflow-hidden py-1"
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
                    setSortOpen(false);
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
    </div>
  );
};
