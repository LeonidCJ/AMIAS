import React, { useState } from 'react';
import { Ruler, Sliders } from 'lucide-react';
import { DEFAULT_SIZE_CHART, SizeRow } from '../data/size-chart.data';

interface AboutSizeChartSectionProps {
  sizeRows: SizeRow[];
  onNavigateProfile: () => void;
}

export const AboutSizeChartSection: React.FC<AboutSizeChartSectionProps> = ({
  sizeRows,
  onNavigateProfile,
}) => {
  const [activeSizePreview, setActiveSizePreview] = useState<string>('L');

  const highlightedSize =
    sizeRows.find((s) => s.label === activeSizePreview) ||
    sizeRows[2] ||
    DEFAULT_SIZE_CHART[2];

  return (
    <section className="border-2 border-[#121212] rounded-3xl p-6 sm:p-10 space-y-8 bg-white shadow-sm">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#e8e8e8] pb-5">
        <div>
          <span className="text-[10px] font-mono uppercase tracking-widest text-neutral-400 font-bold block">
            LABORATORIO DE PATRONAJE • SELECCIONA UNA TALLA PARA INSPECCIONAR
          </span>
          <h2 className="text-xl sm:text-2xl font-extrabold uppercase tracking-tight text-[#121212] flex items-center gap-2 mt-1">
            <Ruler className="w-5 h-5 text-neutral-900" />
            <span>Tabla de Medidas Oficial (Corte Boxy Oversize)</span>
          </h2>
          <p className="text-xs text-neutral-500 mt-0.5">
            Haz clic en cualquier talla para ver sus cotas exactas proyectadas en el plano técnico.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {sizeRows.map((s) => (
            <button
              key={s.label}
              type="button"
              onClick={() => setActiveSizePreview(s.label)}
              className={`w-10 h-10 sm:w-11 sm:h-11 rounded-xl font-mono text-xs font-extrabold transition cursor-pointer border ${
                activeSizePreview === s.label
                  ? 'bg-[#121212] text-white border-[#121212] scale-105 shadow-md'
                  : 'bg-[#fafafa] text-neutral-700 border-[#e8e8e8] hover:border-neutral-900'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-4 bg-[#121212] text-white rounded-3xl p-6 flex flex-col items-center justify-between space-y-5">
          <div className="w-full flex items-center justify-between text-[10px] font-mono text-neutral-400 border-b border-neutral-800 pb-3">
            <span>PLANO TÉCNICO ESCALA 1:10</span>
            <span className="px-2 py-0.5 bg-amber-300 text-[#121212] rounded font-extrabold">
              TALLA {highlightedSize.label}
            </span>
          </div>

          <svg viewBox="0 0 240 240" className="w-52 h-52" fill="none">
            <path
              d="M 88 28 C 96 48, 144 48, 152 28 L 184 36 L 222 76 L 196 112 L 176 96 L 176 210 Q 120 214 64 210 L 64 96 L 44 112 L 18 76 L 56 36 Z"
              fill="#1f1f23"
              stroke="#ffffff"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <line
              x1="64"
              y1="125"
              x2="176"
              y2="125"
              stroke="#60a5fa"
              strokeWidth="2"
              strokeDasharray="4 3"
            />
            <circle cx="64" cy="125" r="3.5" fill="#60a5fa" />
            <circle cx="176" cy="125" r="3.5" fill="#60a5fa" />
            <rect x="92" y="113" width="56" height="20" rx="5" fill="#2563eb" />
            <text x="120" y="126" textAnchor="middle" fill="#ffffff" fontSize="10" fontWeight="bold" fontFamily="monospace">
              A: {highlightedSize.chestCm}cm
            </text>

            <line
              x1="152"
              y1="30"
              x2="152"
              y2="211"
              stroke="#fcd34d"
              strokeWidth="2"
              strokeDasharray="4 3"
            />
            <circle cx="152" cy="30" r="3.5" fill="#fcd34d" />
            <circle cx="152" cy="211" r="3.5" fill="#fcd34d" />
            <rect x="124" y="160" width="56" height="20" rx="5" fill="#fcd34d" />
            <text x="152" y="173" textAnchor="middle" fill="#121212" fontSize="10" fontWeight="bold" fontFamily="monospace">
              B: {highlightedSize.lengthCm}cm
            </text>

            <line x1="56" y1="36" x2="88" y2="28" stroke="#34d399" strokeWidth="3" />
            <rect x="38" y="8" width="52" height="18" rx="4" fill="#10b981" />
            <text x="64" y="20" textAnchor="middle" fill="#ffffff" fontSize="9.5" fontWeight="bold" fontFamily="monospace">
              C: {highlightedSize.shoulderCm}cm
            </text>
          </svg>

          <div className="w-full bg-white/5 border border-white/10 rounded-2xl p-3.5 text-[11px] font-mono space-y-1">
            <div className="flex justify-between">
              <span className="text-neutral-400">Estatura sugerida:</span>
              <strong className="text-white">{highlightedSize.heightGuide}</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-400">Contextura ref.:</span>
              <strong className="text-amber-300">{highlightedSize.weightGuide}</strong>
            </div>
          </div>
        </div>

        <div className="lg:col-span-8 space-y-4">
          {/* Mobile Size Cards (< sm) */}
          <div className="grid grid-cols-1 gap-3 sm:hidden">
            {sizeRows.map((row) => {
              const isSelected = row.label === activeSizePreview;
              return (
                <button
                  key={row.label}
                  type="button"
                  onClick={() => setActiveSizePreview(row.label)}
                  className={`w-full text-left rounded-2xl border p-4 space-y-3 transition cursor-pointer ${
                    isSelected
                      ? 'border-[#121212] bg-amber-50/60 shadow-xs'
                      : 'border-[#e8e8e8] bg-white hover:border-neutral-400'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`w-8 h-8 rounded-xl font-mono text-xs font-extrabold inline-flex items-center justify-center ${
                          isSelected
                            ? 'bg-[#121212] text-amber-300'
                            : 'bg-neutral-100 text-[#121212]'
                        }`}
                      >
                        {row.label}
                      </span>
                      {row.label === 'L' && (
                        <span className="text-[9px] font-mono uppercase bg-[#121212] text-white px-2 py-0.5 rounded-full font-bold">
                          Más Pedida
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] font-mono text-neutral-500 text-right">
                      {row.heightGuide} • {row.weightGuide}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 pt-2.5 border-t border-black/5 text-center font-mono">
                    <div>
                      <span className="text-[9px] uppercase text-neutral-400 block">Pecho (A)</span>
                      <strong className="text-xs text-blue-700 whitespace-nowrap">{row.chestCm} cm</strong>
                    </div>
                    <div>
                      <span className="text-[9px] uppercase text-neutral-400 block">Largo (B)</span>
                      <strong className="text-xs text-[#121212] whitespace-nowrap">{row.lengthCm} cm</strong>
                    </div>
                    <div>
                      <span className="text-[9px] uppercase text-neutral-400 block">Hombro (C)</span>
                      <strong className="text-xs text-emerald-700 whitespace-nowrap">{row.shoulderCm} cm</strong>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Desktop & Tablet Table (>= sm) */}
          <div className="hidden sm:block overflow-x-auto border border-[#e8e8e8] rounded-2xl">
            <table className="w-full min-w-[620px] text-left text-xs font-sans border-collapse">
              <thead className="bg-[#121212] text-white uppercase tracking-wider text-[10px] font-mono">
                <tr>
                  <th className="py-3.5 px-4 text-left whitespace-nowrap">TALLA</th>
                  <th className="py-3.5 px-4 text-center whitespace-nowrap">ANCHO PECHO (A)</th>
                  <th className="py-3.5 px-4 text-center whitespace-nowrap">LARGO TOTAL (B)</th>
                  <th className="py-3.5 px-4 text-center whitespace-nowrap">CAÍDA HOMBRO (C)</th>
                  <th className="py-3.5 px-4 text-right whitespace-nowrap">ESTATURA / PESO REF.</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f0f0f0] text-neutral-800">
                {sizeRows.map((row) => {
                  const isSelected = row.label === activeSizePreview;
                  return (
                    <tr
                      key={row.label}
                      onClick={() => setActiveSizePreview(row.label)}
                      className={`cursor-pointer transition ${
                        isSelected ? 'bg-amber-50/70 font-semibold' : 'hover:bg-neutral-50'
                      }`}
                    >
                      <td className="py-4 px-4 whitespace-nowrap">
                        <div className="flex items-center gap-2.5">
                          <span
                            className={`w-8 h-8 rounded-xl font-mono text-xs font-extrabold inline-flex items-center justify-center ${
                              isSelected
                                ? 'bg-[#121212] text-amber-300 shadow-xs'
                                : 'bg-neutral-100 text-[#121212]'
                            }`}
                          >
                            {row.label}
                          </span>
                          {row.label === 'L' && (
                            <span className="text-[9px] font-mono uppercase bg-[#121212] text-white px-2 py-0.5 rounded-full font-bold">
                              Más Pedida
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-4 px-4 font-mono font-bold text-blue-700 text-center tabular-nums whitespace-nowrap">
                        {row.chestCm} cm
                      </td>
                      <td className="py-4 px-4 font-mono font-bold text-[#121212] text-center tabular-nums whitespace-nowrap">
                        {row.lengthCm} cm
                      </td>
                      <td className="py-4 px-4 font-mono font-bold text-emerald-700 text-center tabular-nums whitespace-nowrap">
                        {row.shoulderCm} cm
                      </td>
                      <td className="py-4 px-4 font-mono text-[11px] text-neutral-600 text-right whitespace-nowrap">
                        <span className="block font-bold text-[#121212]">{row.heightGuide}</span>
                        <span className="text-neutral-400">{row.weightGuide}</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="p-4 bg-[#fafafa] border border-[#e8e8e8] rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="flex items-start sm:items-center gap-2.5 text-neutral-600">
              <Sliders className="w-4 h-4 text-[#121212] shrink-0 mt-0.5 sm:mt-0" />
              <span>
                Tolerancia de confección artesanal: <strong className="text-[#121212]">±1 cm</strong>. Puedes guardar tu talla preferida en <strong>Mi Cuenta</strong>.
              </span>
            </div>
            <button
              type="button"
              onClick={onNavigateProfile}
              className="text-xs font-bold uppercase tracking-wider text-[#121212] hover:underline whitespace-nowrap cursor-pointer self-start sm:self-auto pl-6 sm:pl-0"
            >
              Configurar Mi Talla →
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
