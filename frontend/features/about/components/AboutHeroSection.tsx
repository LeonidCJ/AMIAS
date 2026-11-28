import React from 'react';

const STUDIO_SPECS = [
  { value: '240g', label: 'Gramaje Real' },
  { value: '300 DPI', label: 'DTF Industrial' },
  { value: '2.8 cm', label: 'Cuello Rib 2×1' },
  { value: '< 48h', label: 'Prioridad Show' },
];

export const AboutHeroSection: React.FC = () => {
  return (
    <section className="w-full bg-[#121212] text-white overflow-hidden border-b border-[#C9A45C]/35 grid grid-cols-1 lg:grid-cols-12 items-stretch group">
      <div className="lg:col-span-6 p-6 sm:p-12 lg:p-16 flex flex-col items-center justify-center text-center">
        <div className="w-full max-w-lg mx-auto space-y-6">
          <span className="animate-fade-up inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-[#E6C987] font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-[#C9A45C]" />
            <span>AMIAS TEXTILE STUDIO • LIMA, PERÚ</span>
            <span className="w-1.5 h-1.5 rounded-full bg-[#C9A45C]" />
          </span>

          <h1 className="animate-fade-up animate-delay-100 font-display text-2xl sm:text-3xl lg:text-[2.2rem] font-semibold tracking-[-0.015em] leading-[1.12] text-white">
            Indumentaria diseñada para resistir el show.
          </h1>

          <p className="animate-fade-up animate-delay-200 text-xs sm:text-sm text-neutral-300 leading-relaxed max-w-md mx-auto">
            En AMIAS fusionamos algodón peruano peinado reactivo con patronaje Boxy de alto gramaje. Cada polo se corta bajo especificaciones anatómicas exactas, se estampa en DTF a 300 DPI a 165 °C y se prioriza según la fecha del evento.
          </p>

          <div className="animate-fade-up animate-delay-300 grid grid-cols-2 sm:grid-cols-4 gap-4 pt-5 border-t border-[#C9A45C]/25 text-center w-full">
            {STUDIO_SPECS.map((spec) => (
              <div key={spec.label} className="space-y-1 transition-transform duration-200 hover:-translate-y-0.5">
                <span className="text-base sm:text-lg font-semibold font-mono text-[#E6C987] block tabular-nums">
                  {spec.value}
                </span>
                <span className="text-[10px] uppercase tracking-[0.14em] font-medium text-neutral-400 block">
                  {spec.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="lg:col-span-6 relative min-h-[300px] sm:min-h-[400px] lg:min-h-[500px] overflow-hidden">
        <img
          src="/images/cotton-craft-stack.jpg"
          alt="Polos en algodón peruano peinado reactivo negro, blanco óptico y beige crudo de AMIAS"
          className="animate-scale-in w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
        />
        <div className="absolute inset-x-0 bottom-0 bg-[#121212]/80 backdrop-blur-xs border-t border-[#C9A45C]/35 px-6 lg:px-10 py-3 flex items-center justify-between text-[11px] font-mono uppercase tracking-wider text-neutral-200">
          <span>Algodón Peruano 20/1 y 24/1</span>
          <span className="text-[#E6C987]">Control por Lote</span>
        </div>
      </div>
    </section>
  );
};
