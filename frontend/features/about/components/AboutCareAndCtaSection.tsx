import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

interface AboutCareAndCtaSectionProps {
  catalogHref?: string;
  customHref?: string;
  onNavigateCatalog?: () => void;
  onNavigateCustom?: () => void;
}

export const AboutCareAndCtaSection: React.FC<AboutCareAndCtaSectionProps> = ({
  catalogHref = '/catalog',
  customHref = '/custom',
  onNavigateCatalog,
  onNavigateCustom,
}) => {
  return (
    <section className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
      <div className="bg-[#121212] text-white rounded-3xl p-8 sm:p-10 flex flex-col items-center justify-between text-center gap-7 border border-[#C9A45C]/40">
        <div className="space-y-2.5 max-w-md mx-auto">
          <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#E6C987] font-bold block">
            CATÁLOGO DE CONCIERTOS 2026
          </span>
          <h2 className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-white">
            Ediciones oficiales de gira
          </h2>
          <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed">
            Elige tu polo oficial por evento en algodón reactivo peinado, selecciona tu talla y pasa directo al checkout.
          </p>
        </div>

        {onNavigateCatalog ? (
          <button
            type="button"
            onClick={onNavigateCatalog}
            className="h-12 px-7 rounded-full bg-white text-[#121212] hover:bg-[#E6C987] text-xs font-bold uppercase tracking-wider inline-flex items-center justify-center gap-2 transition cursor-pointer"
          >
            <span>Explorar Catálogo</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        ) : (
          <Link
            href={catalogHref}
            className="h-12 px-7 rounded-full bg-white text-[#121212] hover:bg-[#E6C987] text-xs font-bold uppercase tracking-wider inline-flex items-center justify-center gap-2 transition"
          >
            <span>Explorar Catálogo</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        )}
      </div>

      <div className="bg-[#f7f7f7] text-[#121212] border border-[#e8e8e8] hover:border-[#C9A45C] transition rounded-3xl p-8 sm:p-10 flex flex-col items-center justify-between text-center gap-7">
        <div className="space-y-2.5 max-w-md mx-auto">
          <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#9A7634] font-bold block">
            ESTUDIO DTF A MEDIDA
          </span>
          <h2 className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-[#121212]">
            Diseña tu propia prenda
          </h2>
          <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed">
            Configura silueta, color y talla, sube tu arte en PNG o SVG y ajusta escala, rotación y posición sobre el lienzo.
          </p>
        </div>

        {onNavigateCustom ? (
          <button
            type="button"
            onClick={onNavigateCustom}
            className="h-12 px-7 rounded-full bg-[#121212] text-white hover:bg-neutral-800 text-xs font-bold uppercase tracking-wider inline-flex items-center justify-center gap-2 transition cursor-pointer"
          >
            <span>Ir a Personalizados</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        ) : (
          <Link
            href={customHref}
            className="h-12 px-7 rounded-full bg-[#121212] text-white hover:bg-neutral-800 text-xs font-bold uppercase tracking-wider inline-flex items-center justify-center gap-2 transition"
          >
            <span>Ir a Personalizados</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        )}
      </div>
    </section>
  );
};
