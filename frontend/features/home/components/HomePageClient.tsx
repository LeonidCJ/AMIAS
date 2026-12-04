'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ShoppingBag } from 'lucide-react';
import { StorefrontShell } from '../../../components/layout/StorefrontShell';
import { LandingHeroSection } from '../../../components/landing/LandingHeroSection';
import { DiscountRackSection } from '../../../components/landing/DiscountRackSection';
import { HomeDeliveriesGallerySection } from './HomeDeliveriesGallerySection';
import { RevealOnScroll } from '../../../components/ui/RevealOnScroll';
import { BrandImage } from '../../../components/ui/BrandImage';
import { ChristmasCardCornerHolly } from '../../../components/holiday/ChristmasDecor';
import { formatCurrencyPEN } from '../../../lib/utils/format-currency';
import { getDiscountPercent, getEffectiveProductPrice } from '../../../lib/utils/pricing';
import { catalogApi, DeliveryShowcaseItem } from '../../../lib/api';
import type { ProductDto } from '../../../lib/types/domain.types';

const QUALITY_PILLARS = [
  {
    code: '01 / Tejido 24/1',
    description:
      'Algodón reactivo peinado que conserva forma y color tras lavados continuos.',
  },
  {
    code: '02 / Boxy Fit',
    description:
      'Hombros caídos con caída urbana estructurada diseñada para concierto y diario.',
  },
  {
    code: '03 / DTF 300 DPI',
    description:
      'Estampado por film curado con poliamida elástica de alta definición y resistencia.',
  },
  {
    code: '04 / Entrega Pre-Show',
    description:
      'Despacho programado antes de cada evento en Lima y seguimiento en vivo.',
  },
];

const LOOKBOOK_DEFAULTS = [
  {
    key: 'boxy-black',
    title: 'Polo Oversize Spheres Tour',
    price: 55,
    image: '/images/lookbook-boxy-black.jpg',
    alt: 'Polo oversize boxy negro Coldplay Spheres Tour 2026 AMIAS',
  },
  {
    key: 'boxy-white',
    title: 'Polo Boxy Revival Blink',
    price: 50,
    image: '/images/lookbook-boxy-white.jpg',
    alt: 'Polo oversize boxy blanco óptico Blink-182 World Revival Tour AMIAS',
  },
  {
    key: 'boxy-beige',
    title: 'Polo Acid After Hours Vintage',
    price: 60,
    image: '/images/lookbook-boxy-beige.jpg',
    alt: 'Polo oversize boxy beige The Weeknd After Hours Tour AMIAS',
  },
];

interface HomePageClientProps {
  initialProducts: ProductDto[] | null;
  initialDeliveries: DeliveryShowcaseItem[] | null;
}

interface ShowcaseCardViewModel {
  key: string;
  href: string;
  title: string;
  basePrice: number;
  effectivePrice: number;
  discountPct: number;
  soldUnits: number;
  rank: number;
  image: string;
  alt: string;
}

function getTopProducts(products: ProductDto[] | null): ProductDto[] {
  if (!Array.isArray(products) || products.length === 0) return [];
  return [...products].sort((a, b) => (b.soldUnits ?? 0) - (a.soldUnits ?? 0)).slice(0, 3);
}

export const HomePageClient: React.FC<HomePageClientProps> = ({
  initialProducts,
  initialDeliveries,
}) => {
  const [allProducts, setAllProducts] = useState<ProductDto[] | null>(initialProducts);
  const [catalogProducts, setCatalogProducts] = useState<ProductDto[]>(() =>
    getTopProducts(initialProducts),
  );

  useEffect(() => {
    if (initialProducts !== null) return;
    let cancelled = false;
    async function loadFeatured() {
      try {
        const all = await catalogApi.getProducts();
        if (!cancelled && Array.isArray(all)) {
          setAllProducts(all);
          setCatalogProducts(getTopProducts(all));
        }
      } catch {
        if (!cancelled) setAllProducts([]);
      }
    }
    loadFeatured();
    return () => {
      cancelled = true;
    };
  }, [initialProducts]);

  const showcaseCards: ShowcaseCardViewModel[] =
    catalogProducts.length > 0
      ? catalogProducts.map((item, index) => {
          const fallback = LOOKBOOK_DEFAULTS[index % LOOKBOOK_DEFAULTS.length];
          const discountPct = getDiscountPercent(item.discountPercent);
          return {
            key: item.id,
            href: `/catalog/${item.id}`,
            title: item.name,
            basePrice: item.basePrice,
            effectivePrice: getEffectiveProductPrice(
              item.basePrice,
              discountPct,
              item.promotionalPrice,
            ),
            discountPct,
            soldUnits: Number(item.soldUnits ?? 0),
            rank: index + 1,
            image: item.imageUrl || fallback.image,
            alt: `${item.name} — AMIAS Textile Studio`,
          };
        })
      : LOOKBOOK_DEFAULTS.map((fallback, index) => ({
          key: fallback.key,
          href: '/catalog',
          title: fallback.title,
          basePrice: fallback.price,
          effectivePrice: fallback.price,
          discountPct: 0,
          soldUnits: 0,
          rank: index + 1,
          image: fallback.image,
          alt: fallback.alt,
        }));

  return (
    <StorefrontShell mainClassName="flex-1 space-y-14 sm:space-y-20">
      <LandingHeroSection />

      <RevealOnScroll>
        <DiscountRackSection initialProducts={allProducts} />
      </RevealOnScroll>

      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12 space-y-8 sm:space-y-10">
        <RevealOnScroll>
          <div className="text-center space-y-2.5 max-w-xl mx-auto">
            <h2 className="font-display text-xl sm:text-2xl font-semibold uppercase tracking-[0.04em] text-[#121212]">
              Productos Más Vendidos
            </h2>
            <div className="w-16 gold-divider mx-auto" />
          </div>
        </RevealOnScroll>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 lg:gap-8 items-stretch">
          {showcaseCards.map((card, index) => (
            <RevealOnScroll key={card.key} delayMs={index * 110} className="h-full">
              <div className="relative h-full group hover:-translate-y-1.5 transition-transform duration-300">
                <ChristmasCardCornerHolly />
                <article className="h-full bg-white border border-[#e8e8e8] rounded-2xl overflow-hidden flex flex-col justify-between group-hover:border-[#C9A45C] transition-all duration-300 shadow-xs group-hover:shadow-lg">
                <Link href={card.href} className="relative block aspect-[4/5] bg-[#f4f4f5] overflow-hidden">
                  {card.soldUnits > 0 && (
                    <span className="absolute bottom-3 left-3 z-10 bg-white/95 backdrop-blur-xs border border-[#e8e8e8] text-[#121212] text-[10px] font-mono font-bold px-2.5 py-1 rounded-lg shadow-xs">
                      #{card.rank} • {card.soldUnits} vendido{card.soldUnits === 1 ? '' : 's'}
                    </span>
                  )}
                  {card.discountPct > 0 && (
                    <span className="absolute bottom-3 right-3 z-10 bg-[#121212] border border-[#C9A45C] text-[#E6C987] text-[10px] font-mono font-extrabold px-2.5 py-1 rounded-lg">
                      -{card.discountPct}%
                    </span>
                  )}
                  <BrandImage
                    src={card.image}
                    alt=""
                    fill
                    sizes="64px"
                    aria-hidden="true"
                    className="object-cover scale-110 blur-xl opacity-25 pointer-events-none select-none"
                  />
                  <BrandImage
                    src={card.image}
                    alt={card.alt}
                    fill
                    sizes="(max-width: 640px) 100vw, 33vw"
                    className="object-contain group-hover:scale-[1.03] transition-transform duration-700 ease-out"
                  />
                </Link>

                <div className="p-5 flex flex-col items-center text-center gap-3">
                  <div className="space-y-1 w-full">
                    <h3 className="text-xs font-semibold tracking-wide text-[#121212] truncate">
                      {card.title}
                    </h3>
                    <div className="text-xs font-mono font-semibold tabular-nums flex items-center justify-center gap-2">
                      {card.discountPct > 0 ? (
                        <>
                          <span className="line-through text-neutral-400">
                            {formatCurrencyPEN(card.basePrice)}
                          </span>
                          <span className="font-bold text-[#121212]">
                            {formatCurrencyPEN(card.effectivePrice)}
                          </span>
                        </>
                      ) : (
                        <span className="text-neutral-500">
                          {formatCurrencyPEN(card.basePrice)}
                        </span>
                      )}
                    </div>
                  </div>

                  <Link
                    href={card.href}
                    className="w-full h-10 rounded-lg bg-[#121212] hover:bg-neutral-900 border border-[#121212] hover:border-[#C9A45C] text-white text-[11px] font-bold uppercase tracking-wider inline-flex items-center justify-center gap-2 transition"
                  >
                    <ShoppingBag className="w-3.5 h-3.5 text-[#E6C987]" />
                    <span>Ver Prenda</span>
                  </Link>
                  </div>
                </article>
              </div>
            </RevealOnScroll>
          ))}
        </div>
      </section>

      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8 py-12 border-y border-[#e8e8e8] text-center">
          {QUALITY_PILLARS.map((pillar, index) => (
            <RevealOnScroll key={pillar.code} delayMs={index * 80}>
              <div className="space-y-2 px-3 py-2 rounded-xl border border-transparent hover:border-[#C9A45C]/40 transition-colors duration-200 hover:bg-neutral-50">
                <h3 className="text-xs font-bold uppercase tracking-widest text-[#9A7634]">
                  {pillar.code}
                </h3>
                <p className="text-xs text-neutral-500 leading-relaxed text-center">
                  {pillar.description}
                </p>
              </div>
            </RevealOnScroll>
          ))}
        </div>
      </section>

      <RevealOnScroll>
        <HomeDeliveriesGallerySection initialItems={initialDeliveries} />
      </RevealOnScroll>

      <RevealOnScroll>
        <section className="w-full bg-[#121212] text-white overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch border-t border-[#C9A45C]/35 group">
          <div className="lg:col-span-6 relative min-h-[300px] sm:min-h-[420px] overflow-hidden">
            <BrandImage
              src="/images/cotton-craft-stack.jpg"
              alt="Algodón peruano peinado reactivo en negro, blanco óptico y beige crudo con cuello rib"
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            />
          </div>

          <div className="lg:col-span-6 p-6 sm:p-14 lg:p-16 flex flex-col items-center justify-center text-center space-y-4">
            <span className="text-[10px] uppercase tracking-[0.22em] text-[#E6C987] font-semibold block">
              Confección Peruana
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-[-0.015em] text-white max-w-md mx-auto leading-[1.15]">
              Estructura textil que mantiene su forma
            </h2>
            <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed max-w-md mx-auto">
              Jersey peinado 20/1 y 24/1 con cuello rib reforzado y teñido reactivo estable.
            </p>
            <div className="pt-2 flex justify-center">
              <Link
                href="/about"
                className="h-12 px-8 rounded-full bg-white text-[#121212] hover:bg-[#E6C987] text-xs font-bold uppercase tracking-wider inline-flex items-center justify-center gap-2 transition group/cta"
              >
                <span>Explorar Calidad y Tallas</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover/cta:translate-x-1" />
              </Link>
            </div>
          </div>
        </section>
      </RevealOnScroll>
    </StorefrontShell>
  );
};
