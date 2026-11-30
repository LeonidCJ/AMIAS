'use client';

import React, { useEffect, useRef, useState } from 'react';
import { CalendarHeart, ChevronDown, Filter, Search, Sparkles, X } from 'lucide-react';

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
  searchQuery: string;
  discountedCount: number;
  permanentCount: number;
  specialEventsProductCount: number;
  filteredCount: number;
  onSelectTour: (tourId: string) => void;
  onChangeSearch: (q: string) => void;
}

export const CatalogFilterBar: React.FC<CatalogFilterBarProps> = ({
  tours,
  activeTourId,
  searchQuery,
  discountedCount,
  permanentCount,
  specialEventsProductCount,
  filteredCount,
  onSelectTour,
  onChangeSearch,
}) => {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [specialDropdownOpen, setSpecialDropdownOpen] = useState(false);
  const [tourFilter, setTourFilter] = useState('');
  const dropdownRef = useRef<HTMLDivElement | null>(null);
  const specialDropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
      if (specialDropdownRef.current && !specialDropdownRef.current.contains(e.target as Node)) {
        setSpecialDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const concertTours = tours.filter((t) => t.eventType !== 'SPECIAL_EVENT');
  const specialEvents = tours.filter((t) => t.eventType === 'SPECIAL_EVENT');

  const featuredTours = concertTours.slice(0, 2);
  const overflowTours = concertTours.slice(2);
  const activeOverflowTour = overflowTours.find((t) => t.id === activeTourId);
  const activeSpecialEvent = specialEvents.find((s) => s.id === activeTourId);
  const visibleOverflowTours = overflowTours.filter((t) =>
    t.name.toLowerCase().includes(tourFilter.trim().toLowerCase()),
  );

  return (
    <div className="space-y-3 border-b border-[#e8e8e8] pb-4">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
          <button
            type="button"
            onClick={() => onSelectTour('all')}
            className={`h-9 px-3.5 rounded-full border transition inline-flex items-center gap-1.5 cursor-pointer ${
              activeTourId === 'all'
                ? 'border-[#C9A45C] bg-[#121212] text-[#E6C987]'
                : 'border-[#e5e5e5] bg-white text-neutral-700 hover:border-[#121212]'
            }`}
          >
            <Filter className="w-3 h-3" />
            <span>Todas</span>
          </button>

          {discountedCount > 0 && (
            <button
              type="button"
              onClick={() => onSelectTour('__offers__')}
              className={`h-9 px-3.5 rounded-full border transition inline-flex items-center gap-1.5 cursor-pointer ${
                activeTourId === '__offers__'
                  ? 'border-[#C9A45C] bg-[#121212] text-[#E6C987]'
                  : 'border-[#e5e5e5] bg-white text-[#9A7634] hover:border-[#C9A45C]'
              }`}
            >
              <Sparkles className="w-3 h-3" />
              <span>En Oferta ({discountedCount})</span>
            </button>
          )}

          {(specialEvents.length > 0 || specialEventsProductCount > 0) && (
            <div ref={specialDropdownRef} className="relative flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  onSelectTour('__special_events__');
                  if (specialEvents.length > 1) setSpecialDropdownOpen((prev) => !prev);
                }}
                className={`h-9 px-3.5 rounded-full border transition inline-flex items-center gap-1.5 cursor-pointer ${
                  activeTourId === '__special_events__' || Boolean(activeSpecialEvent)
                    ? 'border-[#C9A45C] bg-[#121212] text-[#E6C987]'
                    : 'border-[#C9A45C]/50 bg-[#fdf9ef] text-[#7c5c20] hover:border-[#121212]'
                }`}
              >
                <CalendarHeart className="w-3.5 h-3.5" />
                <span>
                  {activeSpecialEvent ? activeSpecialEvent.name : `Eventos Especiales (${specialEventsProductCount})`}
                </span>
                {specialEvents.length > 1 && (
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform ${specialDropdownOpen ? 'rotate-180' : ''}`} />
                )}
              </button>

              {specialDropdownOpen && specialEvents.length > 1 && (
                <div className="absolute left-0 top-11 w-64 bg-white border border-[#d4d4d4] rounded-2xl shadow-xl z-40 overflow-hidden py-1">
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

          {permanentCount > 0 && (
            <button
              type="button"
              onClick={() => onSelectTour('__permanent__')}
              className={`h-9 px-3.5 rounded-full border transition cursor-pointer ${
                activeTourId === '__permanent__'
                  ? 'border-[#C9A45C] bg-[#121212] text-[#E6C987]'
                  : 'border-[#e5e5e5] bg-white text-neutral-700 hover:border-[#121212]'
              }`}
            >
              Colección Estudio ({permanentCount})
            </button>
          )}

          {featuredTours.map((tour) => (
            <button
              key={tour.id}
              type="button"
              onClick={() => onSelectTour(tour.id)}
              className={`h-9 px-3.5 rounded-full border transition cursor-pointer max-w-[220px] truncate ${
                activeTourId === tour.id
                  ? 'border-[#C9A45C] bg-[#121212] text-[#E6C987]'
                  : 'border-[#e5e5e5] bg-white text-neutral-700 hover:border-[#121212]'
              }`}
              title={tour.name}
            >
              {tour.name}
            </button>
          ))}

          {overflowTours.length > 0 && (
            <div ref={dropdownRef} className="relative">
              <button
                type="button"
                onClick={() => setDropdownOpen((prev) => !prev)}
                className={`h-9 px-3.5 rounded-full border transition inline-flex items-center gap-1.5 cursor-pointer ${
                  activeOverflowTour
                    ? 'border-[#C9A45C] bg-[#121212] text-[#E6C987]'
                    : 'border-[#e5e5e5] bg-[#fafafa] text-[#121212] hover:border-[#121212]'
                }`}
              >
                <span className="max-w-[160px] truncate">
                  {activeOverflowTour
                    ? activeOverflowTour.name
                    : `Más giras (${overflowTours.length})`}
                </span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform ${dropdownOpen ? 'rotate-180' : ''}`}
                />
              </button>

              {dropdownOpen && (
                <div className="absolute left-0 mt-2 w-72 bg-white border border-[#d4d4d4] rounded-2xl shadow-xl z-40 overflow-hidden">
                  {overflowTours.length > 4 && (
                    <div className="p-2.5 border-b border-[#efefef] bg-[#fafafa]">
                      <input
                        type="text"
                        value={tourFilter}
                        onChange={(e) => setTourFilter(e.target.value)}
                        placeholder="Filtrar gira o artista..."
                        className="w-full px-3 py-1.5 bg-white border border-[#d4d4d4] rounded-xl text-xs font-normal focus:outline-none focus:border-[#121212]"
                      />
                    </div>
                  )}

                  <div className="max-h-64 overflow-y-auto divide-y divide-[#f3f3f3]">
                    {visibleOverflowTours.length === 0 ? (
                      <p className="p-4 text-center text-xs text-neutral-400 font-normal">
                        Sin coincidencias.
                      </p>
                    ) : (
                      visibleOverflowTours.map((tour) => (
                        <button
                          key={tour.id}
                          type="button"
                          onClick={() => {
                            onSelectTour(tour.id);
                            setDropdownOpen(false);
                          }}
                          className={`w-full text-left px-4 py-2.5 hover:bg-[#fafafa] transition cursor-pointer ${
                            activeTourId === tour.id ? 'bg-amber-50/50 text-[#9A7634]' : 'text-[#121212]'
                          }`}
                        >
                          <span className="text-xs font-semibold block truncate">{tour.name}</span>
                          {tour.venue && (
                            <span className="text-[11px] text-neutral-400 font-normal block truncate">
                              {tour.venue}
                            </span>
                          )}
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center gap-3 w-full lg:w-auto">
          <div className="relative flex-1 lg:w-64">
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
