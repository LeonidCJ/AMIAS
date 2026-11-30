'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Header } from '../../components/layout/Header';
import { ProductCard } from '../../components/catalog/ProductCard';
import { CatalogFilterBar } from '../../components/catalog/CatalogFilterBar';
import { RevealOnScroll } from '../../components/ui/RevealOnScroll';
import { ConnectionFallbackCard, ProductGridSkeleton } from '../../components/ui/BrandStateViews';
import { ProductRequestModal } from '../../features/requests/components/ProductRequestModal';
import { ArrowRight, Sparkles } from 'lucide-react';

interface ConcertEvent {
  id: string;
  name: string;
  eventType?: 'CONCERT' | 'SPECIAL_EVENT';
  venue?: string | null;
  eventDate?: string | null;
}

interface Product {
  id: string;
  name: string;
  description?: string | null;
  basePrice: number;
  discountPercent?: number;
  concertEventId?: string | null;
  cutId: string;
  imageUrl?: string | null;
  concertEvent?: { id: string; name: string; eventType?: 'CONCERT' | 'SPECIAL_EVENT'; venue?: string | null };
  cut?: { id: string; name: string; grammageGsm: number };
  cuts?: { id: string; name: string; grammageGsm: number }[];
  color?: { id: string; name: string; hexCode: string } | null;
  colorVariants?: { id?: string; colorId: string; imageUrl?: string | null; color?: { id: string; name: string; hexCode: string } }[];
  sizes?: { sizeId: string; label?: string }[];
}

export default function CatalogPage() {
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [tours, setTours] = useState<ConcertEvent[]>([]);
  const [activeTourId, setActiveTourId] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [requestOpen, setRequestOpen] = useState<boolean>(false);

  const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

  const fetchData = useCallback(async () => {
    try {
      setError(null);
      setLoading(true);
      const [resProducts, resTours] = await Promise.all([
        fetch(`${API_BASE}/products`, { cache: 'no-store' }),
        fetch(`${API_BASE}/concert-events`, { cache: 'no-store' }),
      ]);

      if (!resProducts.ok || !resTours.ok) {
        throw new Error('No se pudo cargar la información del catálogo.');
      }

      const dataProducts = await resProducts.json();
      const dataTours = await resTours.json();

      setProducts(dataProducts);
      setTours(dataTours);
    } catch (err: any) {
      setError(err.message || 'Error al conectar con el servidor.');
    } finally {
      setLoading(false);
    }
  }, [API_BASE]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const isSpecialProduct = (p: Product) => p.concertEvent?.eventType === 'SPECIAL_EVENT';
  const discountedCount = products.filter((p) => (p.discountPercent ?? 0) > 0).length;
  const permanentCount = products.filter((p) => !p.concertEventId).length;
  const specialEventsProductCount = products.filter(isSpecialProduct).length;
  const activeConcertsCount = tours.filter((t) => t.eventType !== 'SPECIAL_EVENT').length;
  const activeSpecialEventsCount = tours.filter((t) => t.eventType === 'SPECIAL_EVENT').length;

  const filteredProducts = products.filter((p) => {
    const matchesTour =
      activeTourId === 'all'
        ? true
        : activeTourId === '__offers__'
          ? (p.discountPercent ?? 0) > 0
          : activeTourId === '__special_events__'
            ? isSpecialProduct(p)
            : activeTourId === '__permanent__'
              ? !p.concertEventId
              : p.concertEventId === activeTourId;
    if (!matchesTour) return false;

    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      p.name.toLowerCase().includes(q) ||
      (p.concertEvent?.name || '').toLowerCase().includes(q) ||
      (p.cut?.name || '').toLowerCase().includes(q) ||
      (p.cuts || []).some((c) => c.name.toLowerCase().includes(q)) ||
      (p.colorVariants || []).some((v) => (v.color?.name || '').toLowerCase().includes(q))
    );
  });

  const specialSectionProducts =
    activeTourId === 'all' ? filteredProducts.filter(isSpecialProduct) : [];
  const mainGridProducts =
    activeTourId === 'all' && specialSectionProducts.length > 0
      ? filteredProducts.filter((p) => !isSpecialProduct(p))
      : filteredProducts;

  return (
    <div className="min-h-screen bg-white text-[#121212] font-sans selection:bg-neutral-900 selection:text-white flex flex-col justify-between">
      {/* Top Announcement Bar */}
      <div className="bg-[#121212] text-white border-b border-[#C9A45C]/35 text-[10px] sm:text-[11px] tracking-[0.08em] sm:tracking-[0.15em] uppercase text-center py-2.5 px-4 font-semibold flex items-center justify-center gap-2">
        <Sparkles className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
        <span>Envíos garantizados antes del show • Lima 2026 • Algodón 24/1 Reactivo</span>
      </div>

      {/* Global Header with Auth Session & Logout */}
      <Header />

      <main className="flex-1 w-full pb-14 space-y-10">
        {/* Cabecera oscura editorial */}
        <section className="w-full relative overflow-hidden bg-[#0e0e0e] border-b border-[#C9A45C]/30">
          <img
            src="/images/rack-tee-black.jpg"
            alt="Colección AMIAS Textile Studio"
            className="absolute inset-0 w-full h-full object-cover opacity-35"
          />
          <div className="absolute inset-0 bg-[#0d0d0d]/70" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(201,164,92,0.16),transparent_65%)]" />

          <div className="relative z-10 max-w-[1440px] mx-auto px-6 lg:px-12 py-12 sm:py-14 text-center space-y-3">
            <span className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#E6C987] block">
              Colecciones Lima 2026
            </span>
            <h1 className="font-display text-2xl sm:text-4xl font-semibold tracking-tight text-white">
              Catálogo de Conciertos
            </h1>
            <p className="text-xs text-neutral-300">
              {activeConcertsCount} giras activas
              {activeSpecialEventsCount > 0 ? ` · ${activeSpecialEventsCount} eventos especiales` : ''} · {products.length} prendas disponibles
            </p>
            <div className="pt-1 flex justify-center">
              <button
                type="button"
                onClick={() => setRequestOpen(true)}
                className="group btn-gold-invite inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-[#C9A45C]/60 bg-white/10 backdrop-blur-sm text-[11px] font-semibold tracking-wide text-[#F3DFAD] hover:bg-[#C9A45C] hover:text-[#121212] hover:border-[#C9A45C] hover:-translate-y-0.5 transition duration-200 cursor-pointer"
              >
                <span>¿Buscas otra gira, corte o color? Solicítalo</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0 transition-transform duration-200 group-hover:translate-x-1" />
              </button>
            </div>
          </div>
        </section>

        {/* Dynamic Tour Filter Bar */}
        <section className="max-w-[1440px] mx-auto px-6 lg:px-12 space-y-6">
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

          {/* Loading & Error */}
          {loading && <ProductGridSkeleton count={8} />}

          {error && (
            <ConnectionFallbackCard
              title="No pudimos cargar el catálogo"
              description={error}
              onRetry={fetchData}
              homeHref="/"
            />
          )}

          {/* Product Grid */}
          {!loading && !error && (
            filteredProducts.length === 0 ? (
              <div className="py-16 text-center space-y-4 border border-dashed border-neutral-300 p-8 rounded-2xl bg-[#fafafa]">
                <p className="text-xs font-sans text-neutral-500">
                  No hay prendas disponibles para tu búsqueda actual.
                </p>
                <button
                  type="button"
                  onClick={() => setRequestOpen(true)}
                  className="inline-flex items-center gap-2 h-10 px-5 rounded-full bg-[#121212] text-white text-xs font-semibold hover:bg-[#9A7634] transition cursor-pointer"
                >
                  <span>Solicitar concierto, corte o color</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <div className="space-y-12">
                {mainGridProducts.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5 sm:gap-6">
                    {mainGridProducts.map((product: Product, index: number) => (
                      <RevealOnScroll key={product.id} delayMs={(index % 4) * 70}>
                        <ProductCard
                          product={product}
                          onSelect={(id) => router.push(`/catalog/${id}`)}
                        />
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

                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5 sm:gap-6">
                      {specialSectionProducts.map((product: Product, index: number) => (
                        <RevealOnScroll key={product.id} delayMs={(index % 4) * 70}>
                          <ProductCard
                            product={product}
                            onSelect={(id) => router.push(`/catalog/${id}`)}
                          />
                        </RevealOnScroll>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )
          )}
        </section>
      </main>

      <ProductRequestModal
        open={requestOpen}
        defaultCategory="MODEL"
        onClose={() => setRequestOpen(false)}
      />

      {/* Footer */}
      <footer className="border-t border-[#e8e8e8] bg-[#fbfbfb] py-8 text-center text-[11px] text-neutral-400">
        © 2026 AMIAS. Todos los derechos reservados. Lima, Perú.
      </footer>
    </div>
  );
}
