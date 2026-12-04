import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { BrandImage } from '../ui/BrandImage';
import { ChristmasSantaSleigh, ChristmasSnowOverlay } from '../holiday/ChristmasDecor';
import { CHRISTMAS_DECOR_ENABLED } from '../../lib/config/seasonal-theme';

const MARQUEE_TOKENS = [
  'ALGODÓN PERUANO 24/1',
  'PATRONAJE BOXY 240G',
  'DTF INDUSTRIAL 300 DPI',
  'TEÑIDO REACTIVO ESTABLE',
  'DESPACHO PRE-SHOW LIMA',
];

export const LandingHeroSection: React.FC = () => {
  return (
    <div>
      <section className="relative w-full bg-[#0e0e0e] text-white border-b border-[#C9A45C]/30 overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <ChristmasSnowOverlay />
        <ChristmasSantaSleigh />

        <div
          className={`lg:col-span-6 relative px-5 pb-10 sm:px-12 sm:pb-12 lg:p-16 flex flex-col items-center justify-center text-center bg-[radial-gradient(ellipse_at_top,rgba(201,164,92,0.14),transparent_60%)] ${
            CHRISTMAS_DECOR_ENABLED ? 'pt-28 sm:pt-32 lg:pt-16' : 'pt-10 sm:pt-12 lg:pt-16'
          }`}
        >
          <div className="w-full max-w-md mx-auto space-y-6">
            <div className="space-y-3.5">
              <h1 className="animate-fade-up font-display text-3xl sm:text-4xl lg:text-[2.65rem] font-semibold tracking-[-0.02em] leading-[1.1] text-white">
                Viste el show{' '}
                <span className="text-[#E6C987]">antes de entrar.</span>
              </h1>

              <p className="animate-fade-up animate-delay-100 text-xs sm:text-sm text-neutral-300">
                Polos Boxy en algodón peruano 240g para tus conciertos en Lima.
              </p>
            </div>

            <div className="animate-fade-up animate-delay-200 grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-sm mx-auto">
              <Link
                href="/catalog"
                className="h-11 px-5 rounded-full bg-[#E6C987] hover:bg-white text-[#121212] text-[11px] font-semibold tracking-[0.12em] uppercase inline-flex items-center justify-center gap-2 transition whitespace-nowrap group/btn"
              >
                <span>Ver Catálogo</span>
                <ArrowRight className="w-4 h-4 shrink-0 transition-transform duration-200 group-hover/btn:translate-x-1" />
              </Link>
              <Link
                href="/custom"
                className="h-11 px-5 rounded-full border border-white/25 hover:border-[#C9A45C] bg-white/5 text-white hover:text-[#E6C987] text-[11px] font-semibold tracking-[0.12em] uppercase inline-flex items-center justify-center transition whitespace-nowrap"
              >
                Personalizar DTF
              </Link>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6 relative bg-[#eaeaea] min-h-[360px] sm:min-h-[480px] lg:min-h-[600px] overflow-hidden group">
          <BrandImage
            src="/images/hero-boxy-studio.jpg"
            alt="Polos Boxy Oversize en algodón reactivo negro y blanco de AMIAS Textile Studio"
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="animate-scale-in object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
          />
          <div className="absolute inset-x-0 bottom-0 bg-[#121212]/80 backdrop-blur-xs border-t border-[#C9A45C]/35 px-4 sm:px-6 lg:px-10 py-2.5 sm:py-3 flex items-center justify-between gap-2 text-[9.5px] sm:text-[11px] font-mono uppercase tracking-[0.08em] sm:tracking-[0.18em] whitespace-nowrap">
            <span className="text-[#E6C987] font-bold">Boxy Silhouette</span>
            <span className="text-neutral-300">Algodón Reactivo 240g</span>
          </div>
        </div>
      </section>

      <div className="border-b border-[#C9A45C]/30 bg-[#151515] py-3.5 overflow-hidden marquee-pause">
        <div className="animate-marquee flex items-center gap-10 whitespace-nowrap text-[11px] font-mono uppercase tracking-[0.24em] text-neutral-300 font-semibold">
          {[...MARQUEE_TOKENS, ...MARQUEE_TOKENS].map((token, idx) => (
            <span key={`${token}-${idx}`} className="inline-flex items-center gap-10">
              <span>{token}</span>
              <span className="w-1.5 h-1.5 rounded-full bg-[#C9A45C] inline-block" />
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};
