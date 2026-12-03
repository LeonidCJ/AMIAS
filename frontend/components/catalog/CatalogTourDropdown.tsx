'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Music2 } from 'lucide-react';
import type { CatalogTourOption } from './CatalogFilterBar';

interface CatalogTourDropdownProps {
  tours: CatalogTourOption[];
  activeTourId: string;
  onSelectTour: (tourId: string) => void;
}

export const CatalogTourDropdown: React.FC<CatalogTourDropdownProps> = ({
  tours,
  activeTourId,
  onSelectTour,
}) => {
  const [open, setOpen] = useState(false);
  const [tourFilter, setTourFilter] = useState('');
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setOpen(false);
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  if (tours.length === 0) return null;

  const activeTour = tours.find((t) => t.id === activeTourId);
  const visibleTours = tours.filter((t) =>
    t.name.toLowerCase().includes(tourFilter.trim().toLowerCase()),
  );

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="listbox"
        onClick={() => setOpen((prev) => !prev)}
        className={`h-8 sm:h-9 px-3 sm:px-3.5 rounded-full border transition inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
          activeTour || open
            ? 'border-[#C9A45C] bg-[#121212] text-[#E6C987]'
            : 'border-[#e5e5e5] bg-[#fafafa] text-[#121212] hover:border-[#121212]'
        }`}
      >
        <Music2 className="w-3 h-3 shrink-0" />
        <span className="max-w-[130px] sm:max-w-[180px] truncate">
          {activeTour ? activeTour.name : `Giras (${tours.length})`}
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <div className="absolute left-0 mt-2 w-72 max-w-[calc(100vw-2rem)] bg-white border border-[#d4d4d4] rounded-2xl shadow-xl z-40 overflow-hidden">
          {tours.length > 5 && (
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
            {activeTour && (
              <button
                type="button"
                onClick={() => {
                  onSelectTour('all');
                  setOpen(false);
                }}
                className="w-full text-left px-4 py-2.5 text-xs font-semibold text-neutral-500 hover:text-[#121212] hover:bg-[#fafafa] transition cursor-pointer"
              >
                Ver todas las giras
              </button>
            )}

            {visibleTours.length === 0 ? (
              <p className="p-4 text-center text-xs text-neutral-400 font-normal">
                Sin coincidencias.
              </p>
            ) : (
              visibleTours.map((tour) => {
                const selected = activeTourId === tour.id;
                return (
                  <button
                    key={tour.id}
                    type="button"
                    onClick={() => {
                      onSelectTour(tour.id);
                      setOpen(false);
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
  );
};
