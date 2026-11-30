'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Camera, CheckCircle2, MapPin, ZoomIn, X, Sparkles } from 'lucide-react';
import { catalogApi, DeliveryShowcaseItem } from '../../../lib/api';

const FALLBACK_SHOWCASE: DeliveryShowcaseItem[] = [
  {
    id: 'fallback-1',
    imageUrl: '/images/studio/black-tee-front.jpg',
    caption: 'Polo Boxy Fit Personalizado DTF · Entrega Express Lima',
    location: 'Miraflores, Lima',
    isActive: true,
    sortOrder: 0,
    createdAt: '',
    updatedAt: '',
  },
  {
    id: 'fallback-2',
    imageUrl: '/images/studio/white-tee-front.jpg',
    caption: 'Edición Tour 2026 en Algodón 24/1 Reactivo · Listo para concierto',
    location: 'San Isidro, Lima',
    isActive: true,
    sortOrder: 1,
    createdAt: '',
    updatedAt: '',
  },
  {
    id: 'fallback-3',
    imageUrl: '/images/studio/beige-tee-side.jpg',
    caption: 'Pedido confirmado y embalado · Envío asegurado por Shalom',
    location: 'Arequipa · Shalom',
    isActive: true,
    sortOrder: 2,
    createdAt: '',
    updatedAt: '',
  },
];

export const HomeDeliveriesGallerySection: React.FC = () => {
  const [items, setItems] = useState<DeliveryShowcaseItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeLightbox, setActiveLightbox] = useState<DeliveryShowcaseItem | null>(null);

  useEffect(() => {
    let mounted = true;
    catalogApi
      .getDeliveryShowcase()
      .then((res) => {
        if (mounted && Array.isArray(res)) {
          setItems(res);
        }
      })
      .catch(() => {
        // Keep clean fallback when offline or unseeded
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const usingLivePhotos = items.length > 0;
  const visibleItems = (usingLivePhotos ? items : FALLBACK_SHOWCASE).slice(0, 6);

  return (
    <section className="max-w-[1440px] mx-auto px-6 lg:px-12 space-y-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#ececec] pb-6">
        <div className="space-y-2 max-w-xl">
          <div className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.18em] text-[#9A7634] font-semibold">
            <Camera className="w-3.5 h-3.5" />
            <span>Evidencia Real de Despachos</span>
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#121212]">
            Nuestros pedidos en acción
          </h2>
          <p className="text-xs sm:text-sm text-[#555555] leading-relaxed">
            Entregas verificadas a clientes en Lima y envíos a provincia por Shalom. Cada polo sale de taller inspeccionado en confección y estampado.
          </p>
        </div>

        <Link
          href="/custom"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#121212] hover:bg-neutral-900 border border-[#121212] hover:border-[#C9A45C] text-white text-[11px] font-bold uppercase tracking-wider transition shrink-0 self-start md:self-auto"
        >
          <Sparkles className="w-3.5 h-3.5 text-[#E6C987]" />
          <span>Diseñar el Mío</span>
        </Link>
      </div>

      {loading && items.length === 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[0, 1, 2].map((idx) => (
            <div key={idx} className="aspect-[4/5] rounded-2xl bg-[#f4f4f5] animate-pulse border border-[#ebebeb]" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {visibleItems.map((entry) => (
            <button
              key={entry.id}
              type="button"
              onClick={() => setActiveLightbox(entry)}
              className="group relative aspect-[4/5] rounded-2xl overflow-hidden bg-[#f4f4f5] border border-[#e8e8e8] hover:border-[#C9A45C] text-left transition-all duration-300 shadow-xs hover:shadow-lg cursor-pointer"
            >
              <img
                src={entry.imageUrl}
                alt={entry.caption || 'Entrega verificada AMIAS'}
                className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />

              <span className="absolute top-3.5 left-3.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/95 text-[#121212] text-[10px] font-semibold shadow-xs">
                <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                <span>{usingLivePhotos ? 'Entrega Verificada' : 'Calidad Taller'}</span>
              </span>

              <span className="absolute top-3.5 right-3.5 w-8 h-8 rounded-full bg-black/55 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <ZoomIn className="w-4 h-4" />
              </span>

              <div className="absolute inset-x-0 bottom-0 p-5 text-white space-y-1.5">
                {entry.location && (
                  <p className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider text-[#E6C987]">
                    <MapPin className="w-3 h-3 shrink-0" />
                    <span>{entry.location}</span>
                  </p>
                )}
                <p className="text-xs sm:text-sm font-medium leading-snug line-clamp-2 text-white/95">
                  {entry.caption || 'Pedido confeccionado y despachado desde taller AMIAS.'}
                </p>
              </div>
            </button>
          ))}
        </div>
      )}

      {activeLightbox && (
        <div
          onClick={() => setActiveLightbox(null)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl border border-[#222222]"
          >
            <div className="relative bg-[#121212] max-h-[72vh] flex items-center justify-center overflow-hidden">
              <img
                src={activeLightbox.imageUrl}
                alt={activeLightbox.caption || 'Entrega AMIAS'}
                className="max-h-[72vh] w-auto object-contain"
              />
              <button
                type="button"
                onClick={() => setActiveLightbox(null)}
                aria-label="Cerrar foto de entrega"
                className="absolute top-3.5 right-3.5 w-9 h-9 rounded-full bg-black/70 hover:bg-black text-white flex items-center justify-center transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {(activeLightbox.caption || activeLightbox.location) && (
              <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-white">
                <p className="text-xs sm:text-sm font-medium text-[#121212]">
                  {activeLightbox.caption || 'Entrega verificada AMIAS'}
                </p>
                {activeLightbox.location && (
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-mono text-[#9A7634] shrink-0">
                    <MapPin className="w-3.5 h-3.5" />
                    {activeLightbox.location}
                  </span>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
};
