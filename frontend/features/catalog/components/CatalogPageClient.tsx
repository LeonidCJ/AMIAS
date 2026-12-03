'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, RotateCcw } from 'lucide-react';
import { StorefrontShell } from '../../../components/layout/StorefrontShell';
import { ChristmasSnowOverlay } from '../../../components/holiday/ChristmasDecor';
import { ProductCard } from '../../../components/catalog/ProductCard';
import { CatalogFilterBar } from '../../../components/catalog/CatalogFilterBar';
import {
  CatalogCutFilterChips,
  CatalogCutFilterKey,
  CatalogSortKey,
} from '../../../components/catalog/CatalogCutFilterChips';
import { RevealOnScroll } from '../../../components/ui/RevealOnScroll';
import { ConnectionFallbackCard, ProductGridSkeleton } from '../../../components/ui/BrandStateViews';
import { BrandImage } from '../../../components/ui/BrandImage';
import { ProductRequestModal } from '../../requests/components/ProductRequestModal';
import { catalogApi } from '../../../lib/api';
import { getErrorMessage } from '../../../lib/utils/error-message';
import type { ConcertEventDto, ProductDto } from '../../../lib/types/domain.types';
import {
  CatalogInitialFilters,
  filterAndSortCatalog,
  isSpecialEventProduct,
  parseInitialCutKey,
  parseInitialSortKey,
} from '../utils/catalog-filters';

interface CatalogPageClientProps {
  initialProducts: ProductDto[] | null;
  initialTours: ConcertEventDto[] | null;
  initialFilters?: CatalogInitialFilters;
}

export const CatalogPageClient: React.FC<CatalogPageClientProps> = ({
  initialProducts,
  initialTours,
  initialFilters,
}) => {
  const router = useRouter();
  const [products, setProducts] = useState<ProductDto[]>(initialProducts ?? []);
  const [tours, setTours] = useState<ConcertEventDto[]>(initialTours ?? []);
  const [activeTourId, setActiveTourId] = useState<string>(initialFilters?.tour || 'all');
  const [activeCutKey, setActiveCutKey] = useState<CatalogCutFilterKey>(() =>
    parseInitialCutKey(initialFilters?.cut),
  );
  const [sortKey, setSortKey] = useState<CatalogSortKey>(() =>
    parseInitialSortKey(initialFilters?.sort),
  );
  const [searchQuery, setSearchQuery] = useState<string>(initialFilters?.q || '');
  const [loading, setLoading] = useState<boolean>(
    initialProducts === null || initialTours === null,
  );
  const [error, setError] = useState<string | null>(null);
  const [requestOpen, setRequestOpen] = useState<boolean>(false);

  const fetchData = useCallback(async () => {
    try {
      setError(null);
      setLoading(true);
      const [dataProducts, dataTours] = await Promise.all([
        catalogApi.getProducts(),
        catalogApi.getConcertEvents(),
      ]);
      setProducts(Array.isArray(dataProducts) ? dataProducts : []);
      setTours(Array.isArray(dataTours) ? dataTours : []);
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'No se pudo cargar la información del catálogo.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (initialProducts !== null && initialTours !== null) return;
    fetchData();
  }, [fetchData, initialProducts, initialTours]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams();
    if (activeTourId !== 'all') params.set('tour', activeTourId);
    if (activeCutKey !== 'all') params.set('cut', activeCutKey);
    if (searchQuery.trim()) params.set('q', searchQuery.trim());
    if (sortKey !== 'featured') params.set('sort', sortKey);
    const qs = params.toString();
    window.history.replaceState(null, '', qs ? `/catalog?${qs}` : '/catalog');
  }, [activeTourId, activeCutKey, searchQuery, sortKey]);

  const discountedCount = products.filter((p) => (p.discountPercent ?? 0) > 0).length;
  const permanentCount = products.filter((p) => !p.concertEventId).length;
  const specialEventsProductCount = products.filter(isSpecialEventProduct).length;
  const activeConcertsCount = tours.filter((t) => t.eventType !== 'SPECIAL_EVENT').length;
  const activeSpecialEventsCount = tours.filter((t) => t.eventType === 'SPECIAL_EVENT').length;

  const { cutCounts, filteredProducts } = filterAndSortCatalog(products, {
    activeTourId,
    activeCutKey,
    searchQuery,
    sortKey,
  });

  const hasActiveFilters =
    activeTourId !== 'all' ||
    activeCutKey !== 'all' ||
    searchQuery.trim().length > 0 ||
    sortKey !== 'featured';

  const handleResetFilters = () => {
    setActiveTourId('all');
    setActiveCutKey('all');
    setSearchQuery('');
    setSortKey('featured');
  };

  const handleSelectProduct = (id: string, colorId?: string) => {
    router.push(colorId ? `/catalog/${id}?color=${encodeURIComponent(colorId)}` : `/catalog/${id}`);
  };

  const specialSectionProducts =
    activeTourId === 'all' ? filteredProducts.filter(isSpecialEventProduct) : [];
  const mainGridProducts =
    activeTourId === 'all' && specialSectionProducts.length > 0
      ? filteredProducts.filter((p) => !isSpecialEventProduct(p))
      : filteredProducts;

  return (
    <StorefrontShell
      mainClassName="flex-1 w-full pb-12 space-y-4"
      overlays={
        <ProductRequestModal
          open={requestOpen}
          defaultCategory="MODEL"
          onClose={() => setRequestOpen(false)}
        />
      }
    >
      <section className="w-full relative overflow-hidden bg-[#0e0e0e] border-b border-[#C9A45C]/30">
        <BrandImage
          src="/images/rack-tee-black.jpg"
          alt="Colección AMIAS Textile Studio"
          fill
          priority
          sizes="100vw"
          className="object-cover opacity-35"
        />
        <ChristmasSnowOverlay density="light" />
        <div className="absolute inset-0 bg-[#0d0d0d]/70" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(201,164,92,0.16),transparent_65%)]" />

        <div className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12 pt-6 sm:pt-7 pb-4 flex flex-col md:flex-row md:items-center md:justify-between gap-3 text-center md:text-left">
          <div className="space-y-1">
            <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#E6C987] block">
              Colecciones Lima 2026
            </span>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-white leading-tight">
              Catálogo de Conciertos
            </h1>
            <p className="text-xs text-neutral-300">
              {activeConcertsCount} {activeConcertsCount === 1 ? 'gira activa' : 'giras activas'}
              {specialEventsProductCount > 0 && activeSpecialEventsCount > 0
                ? ` · ${activeSpecialEventsCount} ${activeSpecialEventsCount === 1 ? 'evento especial' : 'eventos especiales'}`
                : ''}{' '}
              · {products.length} {products.length === 1 ? 'prenda disponible' : 'prendas disponibles'}
            </p>
          </div>
          <div className="flex justify-center md:justify-end shrink-0">
            <button
              type="button"
              onClick={() => setRequestOpen(true)}
              className="group btn-gold-invite inline-flex items-center gap-2 px-4 sm:px-5 py-2 rounded-full border border-[#C9A45C]/60 bg-white/10 backdrop-blur-sm text-[11px] font-semibold tracking-wide text-[#F3DFAD] hover:bg-[#C9A45C] hover:text-[#121212] hover:border-[#C9A45C] hover:-translate-y-0.5 transition duration-200 cursor-pointer"
            >
              <span>¿Buscas otra gira, corte o color? Solicítalo</span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0 transition-transform duration-200 group-hover:translate-x-1" />
            </button>
          </div>
        </div>
      </section>

      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12 space-y-3">
        <CatalogFilterBar
          tours={tours}
          activeTourId={activeTourId}
          searchQuery={searchQuery}
          discountedCount={discountedCount}
          permanentCount={permanentCount}
          specialEventsProductCount={specialEventsProductCount}
          filteredCount={filteredProducts.length}
          onSelectTour={setActiveTourId}
          onChangeSearch={setSearchQuery}
        />

        <CatalogCutFilterChips
          activeCutKey={activeCutKey}
          counts={cutCounts}
          sortKey={sortKey}
          onSelectCut={setActiveCutKey}
          onChangeSort={setSortKey}
        />

        {loading && <ProductGridSkeleton count={8} />}

        {error && (
          <ConnectionFallbackCard
            title="No pudimos cargar el catálogo"
            description={error}
            onRetry={fetchData}
            homeHref="/"
          />
        )}

        {!loading && !error && (
          filteredProducts.length === 0 ? (
            <div className="py-16 text-center space-y-4 border border-dashed border-neutral-300 p-8 rounded-2xl bg-[#fafafa]">
              <p className="text-xs font-sans text-neutral-500">
                No hay prendas disponibles para tu búsqueda actual.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="inline-flex items-center gap-2 h-10 px-5 rounded-full border border-[#121212] bg-white text-[#121212] text-xs font-semibold hover:bg-[#121212] hover:text-white transition cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Limpiar filtros</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setRequestOpen(true)}
                  className="inline-flex items-center gap-2 h-10 px-5 rounded-full bg-[#121212] text-white text-xs font-semibold hover:bg-[#9A7634] transition cursor-pointer"
                >
                  <span>Solicitar concierto, corte o color</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-12">
              {mainGridProducts.length > 0 && (
                <div className="grid grid-cols-1 min-[480px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5 lg:gap-6">
                  {mainGridProducts.map((product, index) => (
                    <RevealOnScroll key={product.id} delayMs={(index % 4) * 70}>
                      <ProductCard product={product} onSelect={handleSelectProduct} />
                    </RevealOnScroll>
                  ))}
                </div>
              )}

              {specialSectionProducts.length > 0 && (
                <div className="space-y-5 pt-4 border-t border-[#efefef]">
                  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
                    <div className="space-y-1">
                      <span className="text-[11px] font-mono uppercase tracking-[0.16em] text-[#9A7634] font-semibold block">
                        Temporadas y Festividades
                      </span>
                      <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#121212]">
                        Eventos Especiales
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveTourId('__special_events__')}
                      className="text-xs font-semibold text-[#9A7634] hover:text-[#121212] transition self-start sm:self-auto cursor-pointer"
                    >
                      Ver solo eventos especiales ({specialSectionProducts.length}) →
                    </button>
                  </div>

                  <div className="grid grid-cols-1 min-[480px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5 lg:gap-6">
                    {specialSectionProducts.map((product, index) => (
                      <RevealOnScroll key={product.id} delayMs={(index % 4) * 70}>
                        <ProductCard product={product} onSelect={handleSelectProduct} />
                      </RevealOnScroll>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )
        )}
      </section>
    </StorefrontShell>
  );
};
