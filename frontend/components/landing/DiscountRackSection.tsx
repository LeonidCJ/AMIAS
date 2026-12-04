'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { formatCurrencyPEN } from '../../lib/utils/format-currency';
import { catalogApi } from '../../lib/api';
import type { ProductDto } from '../../lib/types/domain.types';
import {
  getDiscountPercent,
  getEffectiveProductPrice,
  inferPoloRackVisual,
} from '../../lib/utils/pricing';
import { PoloRackGarmentVisual } from './PoloRackGarmentVisual';
import {
  ChristmasRackGarlandBack,
  ChristmasRackGarlandFront,
} from '../holiday/ChristmasRackGarland';
import { CHRISTMAS_DECOR_ENABLED } from '../../lib/config/seasonal-theme';

interface RackPoloItem {
  id: string;
  name: string;
  eventName: string;
  imageUrl: string | null;
  discountBadge: string;
  originalPrice: number;
  promoPrice: number;
  hexColor: string;
  isDark: boolean;
  cutVariant: 'boxy' | 'regular';
}

interface DiscountRackSectionProps {
  initialProducts?: ProductDto[] | null;
}

function mapProductsToRackPolos(products: ProductDto[]): RackPoloItem[] {
  const usedHexes = new Set<string>();
  return products
    .filter((p) => {
      const pct = getDiscountPercent(p.discountPercent);
      const cutText = `${p.name || ''} ${p.cut?.name || ''}`;
      return pct > 0 && !/hoodie|polera|fleece/i.test(cutText);
    })
    .map((p, idx) => {
      const pct = getDiscountPercent(p.discountPercent);
      const visual = inferPoloRackVisual(p.name, p.cut?.name, {
        color: p.color,
        colorVariants: p.colorVariants,
        defaultImageUrl: p.imageUrl || null,
        rackIndex: idx,
        usedHexes,
      });
      return {
        id: p.id,
        name: p.name,
        eventName: p.concertEvent?.name || '',
        imageUrl: visual.imageUrl || p.imageUrl || null,
        discountBadge: `-${pct}%`,
        originalPrice: p.basePrice,
        promoPrice: getEffectiveProductPrice(p.basePrice, pct, p.promotionalPrice),
        hexColor: visual.hexColor,
        isDark: visual.isDark,
        cutVariant: visual.cutVariant,
      };
    });
}

export const DiscountRackSection: React.FC<DiscountRackSectionProps> = ({
  initialProducts,
}) => {
  const [rackPolos, setRackPolos] = useState<RackPoloItem[]>(() =>
    Array.isArray(initialProducts) ? mapProductsToRackPolos(initialProducts) : [],
  );
  const [loading, setLoading] = useState(!Array.isArray(initialProducts));
  const [activeId, setActiveId] = useState<string | null>(null);

  useEffect(() => {
    if (Array.isArray(initialProducts)) {
      setRackPolos(mapProductsToRackPolos(initialProducts));
      setLoading(false);
      return;
    }
    if (initialProducts === null) return;
    let cancelled = false;
    async function loadDiscountedPolos() {
      try {
        const products = await catalogApi.getProducts();
        if (cancelled || !Array.isArray(products)) return;
        setRackPolos(mapProductsToRackPolos(products));
      } catch {
        if (!cancelled) setRackPolos([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    loadDiscountedPolos();
    return () => {
      cancelled = true;
    };
  }, [initialProducts]);

  return (
    <section className="w-full space-y-10">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12 text-center space-y-2.5">
        <span className="text-[10px] uppercase tracking-[0.22em] text-[#9A7634] font-semibold block">
          Oportunidades de Temporada
        </span>
        <h2 className="font-display text-xl sm:text-2xl font-semibold uppercase tracking-[0.04em] text-[#121212]">
          Perchero de Descuentos
        </h2>
        <div className="w-16 gold-divider mx-auto" />
        <p className="text-xs sm:text-sm text-neutral-500 leading-relaxed max-w-xl mx-auto">
          {rackPolos.length > 0
            ? 'Pasa el cursor o toca cualquier polo en promoción para girarlo al frente e ir directo a su ficha.'
            : 'Prendas seleccionadas del catálogo oficial con descuento vigente.'}
        </p>
        {rackPolos.length > 3 && (
          <span className="lg:hidden text-[10px] font-mono uppercase tracking-[0.18em] text-[#9A7634] block">
            Desliza lateralmente para recorrer el riel
          </span>
        )}
      </div>

      <div
        onMouseLeave={() => setActiveId(null)}
        className={`w-full bg-white border-y border-[#e8e8e8] ${
          CHRISTMAS_DECOR_ENABLED ? 'pt-14' : 'pt-8'
        } overflow-x-auto lg:overflow-hidden`}
      >
        <div className={rackPolos.length > 4 ? 'min-w-[760px] lg:min-w-0 w-full' : 'w-full'}>
          <div className="relative">
            <ChristmasRackGarlandBack />
            <div className="relative z-10 h-3 w-full bg-gradient-to-b from-[#d6c299] via-[#f5efe2] to-[#b5995d] border-y border-[#C9A45C]/70 shadow-sm" />
            <ChristmasRackGarlandFront />
          </div>

          {loading ? (
            <div className="max-w-[1440px] mx-auto px-6 py-20 text-center text-xs font-mono uppercase tracking-widest text-neutral-400">
              Cargando ofertas vigentes del catálogo...
            </div>
          ) : rackPolos.length === 0 ? (
            <div className="max-w-[1440px] mx-auto px-6 py-16 text-center space-y-4">
              <p className="text-xs sm:text-sm text-neutral-500">
                Por ahora no hay polos con descuento activo en el perchero.
              </p>
              <Link
                href="/catalog"
                className="inline-flex items-center justify-center px-6 py-2.5 rounded-full bg-[#121212] hover:bg-neutral-900 border border-[#121212] hover:border-[#C9A45C] text-[#E6C987] text-[11px] font-bold uppercase tracking-[0.14em] transition"
              >
                Explorar Catálogo Completo
              </Link>
            </div>
          ) : (
            <div className="max-w-[1600px] mx-auto flex items-start justify-center px-6 sm:px-12 lg:px-16 pb-28">
              {rackPolos.map((polo) => {
                const isActive = polo.id === activeId;
                return (
                  <div
                    key={polo.id}
                    onMouseEnter={() => setActiveId(polo.id)}
                    onMouseLeave={() => setActiveId((prev) => (prev === polo.id ? null : prev))}
                    onClick={() => setActiveId((prev) => (prev === polo.id ? null : polo.id))}
                    className={`relative min-w-0 flex flex-col items-center cursor-pointer transition-all duration-300 ${
                      rackPolos.length <= 3
                        ? isActive
                          ? 'w-56 sm:w-64 px-3'
                          : 'w-36 sm:w-44 px-2 opacity-95 hover:opacity-100'
                        : isActive
                          ? 'flex-[2] px-2'
                          : 'flex-1 opacity-95 hover:opacity-100'
                    }`}
                  >
                    <div className="relative flex flex-col items-center -mt-[1px]">
                      <span
                        className={`w-[1.5px] ${
                          CHRISTMAS_DECOR_ENABLED ? 'h-11' : 'h-5'
                        } bg-[#C9A45C]/70 block`}
                      />
                      <span
                        className={`relative z-10 border shadow-xs font-mono font-extrabold tracking-tight transition-all duration-300 ${
                          isActive
                            ? 'bg-[#121212] text-[#E6C987] border-[#C9A45C] px-3 py-1 text-xs scale-105'
                            : 'bg-white text-[#121212] border-[#e4dac3] px-2.5 py-1 text-[10px]'
                        }`}
                      >
                        {polo.discountBadge}
                      </span>
                      <span className="w-[1.5px] h-4 bg-[#C9A45C]/70 block" />
                    </div>

                    <div className="-mt-2 flex items-center justify-center w-full">
                      <PoloRackGarmentVisual
                        hexColor={polo.hexColor}
                        isDark={polo.isDark}
                        isActive={isActive}
                        cutVariant={polo.cutVariant}
                        imageUrl={polo.imageUrl}
                        name={polo.name}
                        eventName={polo.eventName}
                      />
                    </div>

                    {isActive && (
                      <div className="absolute top-full left-1/2 -translate-x-1/2 pt-2 flex flex-col items-center text-center gap-1.5 z-20">
                        <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#121212] whitespace-nowrap">
                          {polo.name}
                        </h3>
                        <div className="text-[11px] font-mono tabular-nums flex items-center justify-center gap-2 whitespace-nowrap">
                          <span className="line-through text-neutral-400">
                            {formatCurrencyPEN(polo.originalPrice)}
                          </span>
                          <span className="font-bold text-[#121212]">
                            {formatCurrencyPEN(polo.promoPrice)}
                          </span>
                        </div>
                        <Link
                          href={`/catalog/${polo.id}`}
                          className="mt-0.5 px-5 py-2 bg-[#121212] hover:bg-neutral-900 border border-[#121212] hover:border-[#C9A45C] text-[#E6C987] text-[11px] font-extrabold uppercase tracking-[0.14em] transition whitespace-nowrap"
                        >
                          Comprar
                        </Link>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
