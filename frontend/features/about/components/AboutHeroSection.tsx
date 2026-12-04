import React from 'react';
import { BrandImage } from '../../../components/ui/BrandImage';

const MARQUEE_RIBBON_ITEMS = [
  { label: 'Algodón Peruano 20/1 y 24/1', image: '/images/about-atelier-hero.jpg' },
  { label: 'Gramaje Real 240g', image: '/images/polo-charcoal-studio.jpg' },
  { label: 'Estampado DTF 300 DPI', image: '/images/polo-indigo-lookbook.jpg' },
  { label: 'Cuello Rib 2.8 cm', image: '/images/lookbook-boxy-black.jpg' },
  { label: 'Control por Lote', image: '/images/polo-olive-lookbook.jpg' },
  { label: 'Despacho Pre-Show Lima', image: '/images/about-standard-tee.jpg' },
];

export const AboutHeroSection: React.FC = () => {
  return (
    <div>
      <section className="w-full bg-white grid grid-cols-1 md:grid-cols-2 gap-[3px] border-b border-[#121212]">
        <div className="relative min-h-[320px] sm:min-h-[460px] lg:min-h-[560px] overflow-hidden bg-[#121212] group">
          <BrandImage
            src="/images/about-atelier-hero.jpg"
            alt="Taller textil AMIAS en concreto arquitectónico con perchero de polos Boxy Fit y mesa de corte"
            fill
            priority
            sizes="(max-width: 768px) 100vw, 50vw"
            className="animate-scale-in object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent pointer-events-none" />
          <div className="relative z-10 h-full min-h-[320px] sm:min-h-[460px] lg:min-h-[560px] flex items-end justify-center md:justify-start text-center md:text-left pb-9 sm:pb-12 px-6 sm:px-10 lg:px-14">
            <div className="animate-fade-up space-y-1.5 text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.45)]">
              <h1 className="font-display text-xl sm:text-2xl lg:text-[1.75rem] font-bold uppercase tracking-[0.02em] leading-tight">
                Nuestro Taller
              </h1>
              <a
                href="#proceso-taller"
                className="inline-block text-xs sm:text-[13px] font-medium text-white/95 hover:text-[#E6C987] underline underline-offset-4 decoration-white/65 hover:decoration-[#E6C987] transition"
              >
                Ver proceso en 4 etapas
              </a>
            </div>
          </div>
        </div>

        <div className="relative min-h-[320px] sm:min-h-[460px] lg:min-h-[560px] overflow-hidden bg-[#121212] group">
          <BrandImage
            src="/images/about-standard-tee.jpg"
            alt="Polo Boxy Fit lavado carbón AMIAS sobre losa de concreto arquitectónico con luz natural"
            fill
            priority
            sizes="(max-width: 768px) 100vw, 50vw"
            className="animate-scale-in object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.03]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent pointer-events-none" />
          <div className="relative z-10 h-full min-h-[320px] sm:min-h-[460px] lg:min-h-[560px] flex items-end justify-center md:justify-start text-center md:text-left pb-9 sm:pb-12 px-6 sm:px-10 lg:px-14">
            <div className="animate-fade-up animate-delay-100 space-y-1.5 text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.5)]">
              <span className="font-display text-xl sm:text-2xl lg:text-[1.75rem] font-bold uppercase tracking-[0.02em] leading-tight block">
                Nuestro Estándar
              </span>
              <a
                href="#tabla-tallas"
                className="inline-block text-xs sm:text-[13px] font-medium text-white/95 hover:text-[#E6C987] underline underline-offset-4 decoration-white/65 hover:decoration-[#E6C987] transition"
              >
                Ver guía de tallas
              </a>
            </div>
          </div>
        </div>
      </section>

      <div className="marquee-pause bg-[#121212] text-white border-b border-[#C9A45C]/30 py-2.5 overflow-hidden">
        <div className="animate-marquee flex items-center gap-8 sm:gap-12 whitespace-nowrap">
          {[...MARQUEE_RIBBON_ITEMS, ...MARQUEE_RIBBON_ITEMS].map((item, idx) => (
            <div
              key={`${item.label}-${idx}`}
              className="inline-flex items-center gap-3.5 sm:gap-4"
            >
              <div className="relative w-7 h-8 sm:w-8 sm:h-9 overflow-hidden bg-neutral-900 border border-white/15 shrink-0">
                <BrandImage
                  src={item.image}
                  alt={item.label}
                  fill
                  sizes="36px"
                  className="object-cover"
                />
              </div>
              <span className="font-display text-[11px] sm:text-xs font-bold uppercase tracking-[0.05em] text-white">
                {item.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
