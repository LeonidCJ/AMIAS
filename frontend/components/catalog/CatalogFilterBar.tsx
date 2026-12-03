'use client';

import React, { useEffect, useRef, useState } from 'react';
import { CalendarHeart, ChevronDown, Filter, Search, Sparkles, X } from 'lucide-react';
import {
  CatalogCutDropdown,
  CatalogCutFilterKey,
  CatalogSortDropdown,
  CatalogSortKey,
} from './CatalogCutFilterChips';
import { CatalogTourDropdown } from './CatalogTourDropdown';

export interface CatalogTourOption {
  id: string;
  name: string;
  eventType?: 'CONCERT' | 'SPECIAL_EVENT';
  venue?: string | null;
  eventDate?: string | null;
}

interface CatalogFilterBarProps {
  tours: CatalogTourOption[];
  activeTourId: string;
  activeCutKey: CatalogCutFilterKey;
  cutCounts: Record<CatalogCutFilterKey, number>;
  sortKey: CatalogSortKey;
  searchQuery: string;
  discountedCount: number;
  permanentCount: number;
  specialEventsProductCount: number;
  filteredCount: number;
  onSelectTour: (tourId: string) => void;
  onSelectCut: (cutKey: CatalogCutFilterKey) => void;
  onChangeSort: (sortKey: CatalogSortKey) => void;
  onChangeSearch: (q: string) => void;
}

export const CatalogFilterBar: React.FC<CatalogFilterBarProps> = ({
  tours,
  activeTourId,
  activeCutKey,
  cutCounts,
  sortKey,
  searchQuery,
  discountedCount,
  permanentCount,
  specialEventsProductCount,
  filteredCount,
  onSelectTour,
  onSelectCut,
  onChangeSort,
  onChangeSearch,
}) => {
  const [specialDropdownOpen, setSpecialDropdownOpen] = useState(false);
  const specialRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (specialRef.current && !specialRef.current.contains(e.target as Node)) {
        setSpecialDropdownOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSpecialDropdownOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  const concertTours = tours.filter((t) => t.eventType !== 'SPECIAL_EVENT');
  const specialEvents = tours.filter((t) => t.eventType === 'SPECIAL_EVENT');
  const activeSpecialEvent = specialEvents.find((s) => s.id === activeTourId);

  return (
    <div className="border-b border-[#e8e8e8] pb-3.5">
      <div className="flex flex-col-reverse lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 text-[11px] sm:text-xs font-semibold">
          <button
            type="button"
            onClick={() => onSelectTour('all')}
            className={`h-8 sm:h-9 px-3 sm:px-3.5 rounded-full border transition inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
              activeTourId === 'all'
                ? 'border-[#C9A45C] bg-[#121212] text-[#E6C987]'
                : 'border-[#e5e5e5] bg-white text-neutral-700 hover:border-[#121212]'
            }`}
          >
            <Filter className="w-3 h-3 shrink-0" />
            <span>Todas</span>
          </button>

          {discountedCount > 0 && (
            <button
              type="button"
              onClick={() => onSelectTour('__offers__')}
              className={`h-8 sm:h-9 px-3 sm:px-3.5 rounded-full border transition inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                activeTourId === '__offers__'
                  ? 'border-[#C9A45C] bg-[#121212] text-[#E6C987]'
                  : 'border-[#e5e5e5] bg-white text-[#9A7634] hover:border-[#C9A45C]'
              }`}
            >
              <Sparkles className="w-3 h-3 shrink-0" />
              <span className="sm:hidden">Ofertas ({discountedCount})</span>
              <span className="hidden sm:inline">En Oferta ({discountedCount})</span>
            </button>
          )}

          {permanentCount > 0 && (
            <button
              type="button"
              onClick={() => onSelectTour('__permanent__')}
              className={`h-8 sm:h-9 px-3 sm:px-3.5 rounded-full border transition cursor-pointer whitespace-nowrap ${
                activeTourId === '__permanent__'
                  ? 'border-[#C9A45C] bg-[#121212] text-[#E6C987]'
                  : 'border-[#e5e5e5] bg-white text-neutral-700 hover:border-[#121212]'
              }`}
            >
              <span className="sm:hidden">Estudio ({permanentCount})</span>
              <span className="hidden sm:inline">Colección Estudio ({permanentCount})</span>
            </button>
          )}

          <CatalogTourDropdown
            tours={concertTours}
            activeTourId={activeTourId}
            onSelectTour={onSelectTour}
          />

          {specialEventsProductCount > 0 && (
            <div ref={specialRef} className="relative">
              <button
                type="button"
                onClick={() => {
                  onSelectTour('__special_events__');
                  if (specialEvents.length > 1) setSpecialDropdownOpen((prev) => !prev);
                }}
                className={`h-8 sm:h-9 px-3 sm:px-3.5 rounded-full border transition inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                  activeTourId === '__special_events__' || Boolean(activeSpecialEvent)
                    ? 'border-[#C9A45C] bg-[#121212] text-[#E6C987]'
                    : 'border-[#C9A45C]/50 bg-[#fdf9ef] text-[#7c5c20] hover:border-[#121212]'
                }`}
              >
                <CalendarHeart className="w-3.5 h-3.5 shrink-0" />
                <span>
                  {activeSpecialEvent ? activeSpecialEvent.name : `Especiales (${specialEventsProductCount})`}
                </span>
                {specialEvents.length > 1 && (
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform ${specialDropdownOpen ? 'rotate-180' : ''}`} />
                )}
              </button>

              {specialDropdownOpen && specialEvents.length > 1 && (
                <div className="absolute left-0 mt-2 w-64 max-w-[calc(100vw-2rem)] bg-white border border-[#d4d4d4] rounded-2xl shadow-xl z-40 overflow-hidden py-1">
                  <button
                    type="button"
                    onClick={() => {
                      onSelectTour('__special_events__');
                      setSpecialDropdownOpen(false);
                    }}
                    className={`w-full text-left px-4 py-2 text-xs hover:bg-[#fafafa] cursor-pointer ${
                      activeTourId === '__special_events__' ? 'font-bold text-[#9A7634]' : 'font-medium text-[#121212]'
                    }`}
                  >
                    Todos los Eventos Especiales
                  </button>
                  {specialEvents.map((evt) => (
                    <button
                      key={evt.id}
                      type="button"
                      onClick={() => {
                        onSelectTour(evt.id);
                        setSpecialDropdownOpen(false);
                      }}
                      className={`w-full text-left px-4 py-2 text-xs hover:bg-[#fafafa] cursor-pointer ${
                        activeTourId === evt.id ? 'font-bold text-[#9A7634]' : 'font-medium text-[#121212]'
                      }`}
                    >
                      {evt.name}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          <CatalogCutDropdown
            activeCutKey={activeCutKey}
            counts={cutCounts}
            onSelectCut={onSelectCut}
          />

          <div className="lg:hidden">
            <CatalogSortDropdown sortKey={sortKey} onChangeSort={onChangeSort} />
          </div>
        </div>

        <div className="flex items-center gap-2.5 w-full lg:w-auto">
          <div className="hidden lg:block">
            <CatalogSortDropdown sortKey={sortKey} onChangeSort={onChangeSort} />
          </div>

          <div className="relative flex-1 lg:w-60">
            <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onChangeSearch(e.target.value)}
              placeholder="Buscar polo, evento o artista..."
              className="w-full h-9 pl-9 pr-8 rounded-full border border-[#e5e5e5] bg-[#fafafa] focus:bg-white focus:border-[#121212] focus:outline-none text-xs text-[#121212]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onChangeSearch('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-[#121212] cursor-pointer"
                aria-label="Limpiar búsqueda"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <span className="text-[11px] font-mono text-neutral-500 whitespace-nowrap shrink-0 tabular-nums">
            {filteredCount} prenda{filteredCount === 1 ? '' : 's'}
          </span>
        </div>
      </div>
    </div>
  );
};
