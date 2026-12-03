'use client';

import React, { useEffect, useRef, useState } from 'react';
import { CalendarHeart, Check, ChevronDown, Filter, Music2, Search, Sparkles, X } from 'lucide-react';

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
  const [toursDropdownOpen, setToursDropdownOpen] = useState(false);
  const [specialDropdownOpen, setSpecialDropdownOpen] = useState(false);
  const [tourFilter, setTourFilter] = useState('');
  const toursRef = useRef<HTMLDivElement | null>(null);
  const specialRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (toursRef.current && !toursRef.current.contains(e.target as Node)) {
        setToursDropdownOpen(false);
      }
      if (specialRef.current && !specialRef.current.contains(e.target as Node)) {
        setSpecialDropdownOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setToursDropdownOpen(false);
        setSpecialDropdownOpen(false);
      }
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
  const activeConcertTour = concertTours.find((t) => t.id === activeTourId);
  const activeSpecialEvent = specialEvents.find((s) => s.id === activeTourId);
  const visibleConcertTours = concertTours.filter((t) =>
    t.name.toLowerCase().includes(tourFilter.trim().toLowerCase()),
  );

  return (
    <div className="border-b border-[#e8e8e8] pb-4">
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

          {concertTours.length > 0 && (
            <div ref={toursRef} className="relative">
              <button
                type="button"
                aria-expanded={toursDropdownOpen}
                aria-haspopup="listbox"
                onClick={() => setToursDropdownOpen((prev) => !prev)}
                className={`h-8 sm:h-9 px-3 sm:px-3.5 rounded-full border transition inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                  activeConcertTour || toursDropdownOpen
                    ? 'border-[#C9A45C] bg-[#121212] text-[#E6C987]'
                    : 'border-[#e5e5e5] bg-[#fafafa] text-[#121212] hover:border-[#121212]'
                }`}
              >
                <Music2 className="w-3 h-3 shrink-0" />
                <span className="max-w-[130px] sm:max-w-[180px] truncate">
                  {activeConcertTour ? activeConcertTour.name : `Giras (${concertTours.length})`}
                </span>
                <ChevronDown
                  className={`w-3.5 h-3.5 shrink-0 transition-transform ${toursDropdownOpen ? 'rotate-180' : ''}`}
                />
              </button>

              {toursDropdownOpen && (
                <div className="absolute left-0 mt-2 w-72 max-w-[calc(100vw-2rem)] bg-white border border-[#d4d4d4] rounded-2xl shadow-xl z-40 overflow-hidden">
                  {concertTours.length > 5 && (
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
                    {activeConcertTour && (
                      <button
                        type="button"
                        onClick={() => {
                          onSelectTour('all');
                          setToursDropdownOpen(false);
                        }}
                        className="w-full text-left px-4 py-2.5 text-xs font-semibold text-neutral-500 hover:text-[#121212] hover:bg-[#fafafa] transition cursor-pointer"
                      >
                        Ver todas las giras
                      </button>
                    )}

                    {visibleConcertTours.length === 0 ? (
                      <p className="p-4 text-center text-xs text-neutral-400 font-normal">
                        Sin coincidencias.
                      </p>
                    ) : (
                      visibleConcertTours.map((tour) => {
                        const selected = activeTourId === tour.id;
                        return (
                          <button
                            key={tour.id}
                            type="button"
                            onClick={() => {
                              onSelectTour(tour.id);
                              setToursDropdownOpen(false);
                            }}
                            className={`w-full text-left px-4 py-2.5 hover:bg-[#fafafa] transition cursor-pointer flex items-center justify-between gap-2 ${
                              selected ? 'bg-amber-50/50 text-[#9A7634]' : 'text-[#121212]'
                            }`}
                          >
                            <div className="min-w-0">
                              <span className="text-xs font-semibold block truncate">{tour.name}</span>
                              {tour.venue && (
                                <span className="text-[11px] text-neutral-400 font-normal block truncate">
                                  {tour.venue}
                                </span>
                              )}
                            </div>
                            {selected && <Check className="w-3.5 h-3.5 shrink-0 text-[#9A7634]" />}
                          </button>
                        );
                      })
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {(specialEvents.length > 0 || specialEventsProductCount > 0) && (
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
        </div>

        <div className="flex items-center gap-2.5 w-full lg:w-auto">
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
