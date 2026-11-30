import React, { useEffect, useState } from 'react';
import { Ruler, Sliders } from 'lucide-react';
import {
  CUT_SIZE_CHARTS,
  CutFitKey,
  ORDERED_CUT_CHARTS,
  SIZE_APPROX_DISCLAIMER,
} from '../data/size-chart.data';

interface AboutSizeChartSectionProps {
  initialCutKey?: CutFitKey;
  compact?: boolean;
  onNavigateProfile?: () => void;
}

const CUT_SVG_PATHS: Record<CutFitKey, string> = {
  boxy: 'M 88 28 C 96 46, 144 46, 152 28 L 192 38 L 228 84 L 200 114 L 182 94 L 182 198 Q 120 202 58 198 L 58 94 L 40 114 L 12 84 L 48 38 Z',
  oversize: 'M 86 28 C 96 48, 144 48, 154 28 L 190 40 L 228 92 L 200 120 L 180 96 L 180 214 Q 120 218 60 214 L 60 96 L 40 120 L 12 92 L 50 40 Z',
  regular: 'M 90 28 C 98 46, 142 46, 150 28 L 178 36 L 214 74 L 192 104 L 170 90 L 170 208 Q 120 212 70 208 L 70 90 L 48 104 L 26 74 L 62 36 Z',
};

export const AboutSizeChartSection: React.FC<AboutSizeChartSectionProps> = ({
  initialCutKey = 'boxy',
  compact = false,
  onNavigateProfile,
}) => {
  const [activeCut, setActiveCut] = useState<CutFitKey>(initialCutKey);
  const [activeSizePreview, setActiveSizePreview] = useState<string>('L');

  useEffect(() => {
    setActiveCut(initialCutKey);
  }, [initialCutKey]);

  const cutSpec = CUT_SIZE_CHARTS[activeCut];
  const sizeRows = cutSpec.rows;
  const highlightedSize =
    sizeRows.find((s) => s.label === activeSizePreview) || sizeRows[2] || sizeRows[0];

  return (
    <section
      className={
        compact
          ? 'space-y-5 bg-white font-sans'
          : 'border-2 border-[#121212] rounded-3xl p-6 sm:p-10 space-y-8 bg-white shadow-sm'
      }
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#e8e8e8] pb-5">
        <div className="space-y-1">
          <span className="text-[10px] font-mono uppercase tracking-widest text-[#9A7634] font-bold block">
            TABLA OFICIAL AMIAS · 3 CORTES DISPONIBLES
          </span>
          <h2 className="text-xl sm:text-2xl font-extrabold uppercase tracking-tight text-[#121212] flex items-center gap-2">
            <Ruler className="w-5 h-5 text-neutral-900 shrink-0" />
            <span>{cutSpec.title}</span>
          </h2>
          <p className="text-xs text-neutral-500">{cutSpec.subtitle}</p>
        </div>

        <div className="inline-flex flex-wrap items-center gap-1.5 bg-[#f5f5f5] p-1 rounded-2xl border border-[#e5e5e5] self-start md:self-auto">
          {ORDERED_CUT_CHARTS.map((chart) => (
            <button
              key={chart.key}
              type="button"
              onClick={() => setActiveCut(chart.key)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                activeCut === chart.key
                  ? 'bg-[#121212] text-[#E6C987] shadow-xs'
                  : 'text-neutral-600 hover:text-[#121212]'
              }`}
            >
              {chart.shortLabel}
            </button>
          ))}
        </div>
      </div>

      <div className={`grid grid-cols-1 ${compact ? '' : 'lg:grid-cols-12'} gap-6 items-center`}>
        <div
          className={`${
            compact ? '' : 'lg:col-span-4'
          } bg-[#121212] text-white rounded-3xl p-5 flex flex-col items-center justify-between space-y-4`}
        >
          <div className="w-full flex items-center justify-between text-[10px] font-mono text-neutral-400 border-b border-neutral-800 pb-2.5">
            <span>{cutSpec.shortLabel.toUpperCase()}</span>
            <div className="flex items-center gap-1">
              {sizeRows.map((s) => (
                <button
                  key={s.label}
                  type="button"
                  onClick={() => setActiveSizePreview(s.label)}
                  className={`px-2 py-0.5 rounded font-bold cursor-pointer transition ${
                    highlightedSize.label === s.label
                      ? 'bg-[#E6C987] text-[#121212]'
                      : 'bg-white/10 text-neutral-300 hover:bg-white/20'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          <svg viewBox="0 0 240 240" className={compact ? 'w-40 h-40' : 'w-48 h-48'} fill="none">
            <path
              d={CUT_SVG_PATHS[activeCut]}
              fill="#1f1f23"
              stroke="#ffffff"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <line x1="62" y1="114" x2="178" y2="114" stroke="#60a5fa" strokeWidth="2" strokeDasharray="4 3" />
            <rect x="86" y="102" width="68" height="20" rx="5" fill="#2563eb" />
            <text x="120" y="115" textAnchor="middle" fill="#ffffff" fontSize="10" fontWeight="bold" fontFamily="monospace">
              Ancho {highlightedSize.chestCm}cm
            </text>

            <line x1="150" y1="30" x2="150" y2="206" stroke="#fcd34d" strokeWidth="2" strokeDasharray="4 3" />
            <rect x="116" y="156" width="68" height="20" rx="5" fill="#fcd34d" />
            <text x="150" y="169" textAnchor="middle" fill="#121212" fontSize="10" fontWeight="bold" fontFamily="monospace">
              Largo {highlightedSize.lengthCm}cm
            </text>
          </svg>

          <div className="w-full bg-white/5 border border-white/10 rounded-2xl p-3 text-[11px] font-mono space-y-1">
            <div className="flex justify-between gap-2">
              <span className="text-neutral-400">Altura recomendada:</span>
              <strong className="text-[#E6C987]">{highlightedSize.heightGuide}</strong>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-neutral-400">Calce:</span>
              <strong className="text-white">{highlightedSize.fitNote}</strong>
            </div>
          </div>
        </div>

        <div className={`${compact ? '' : 'lg:col-span-8'} space-y-4`}>
          <div className="overflow-x-auto border border-[#e8e8e8] rounded-2xl">
            <table className="w-full text-left text-xs font-sans border-collapse">
              <thead className="bg-[#121212] text-white uppercase tracking-wider text-[10px] font-mono">
                <tr>
                  <th className="py-3.5 px-4 text-left whitespace-nowrap">TALLA</th>
                  <th className="py-3.5 px-4 text-center whitespace-nowrap">ANCHO (CM)</th>
                  <th className="py-3.5 px-4 text-center whitespace-nowrap">LARGO (CM)</th>
                  <th className="py-3.5 px-4 text-right whitespace-nowrap">ALTURA RECOMENDADA</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f0f0f0] text-neutral-800">
                {sizeRows.map((row) => {
                  const isSelected = row.label === highlightedSize.label;
                  return (
                    <tr
                      key={row.label}
                      onClick={() => setActiveSizePreview(row.label)}
                      className={`cursor-pointer transition ${
                        isSelected ? 'bg-amber-50/70 font-semibold' : 'hover:bg-neutral-50'
                      }`}
                    >
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span
                          className={`w-8 h-8 rounded-xl font-mono text-xs font-extrabold inline-flex items-center justify-center ${
                            isSelected
                              ? 'bg-[#121212] text-[#E6C987] shadow-xs'
                              : 'bg-neutral-100 text-[#121212]'
                          }`}
                        >
                          {row.label}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 font-mono font-bold text-blue-700 text-center tabular-nums">
                        {row.chestCm} cm
                      </td>
                      <td className="py-3.5 px-4 font-mono font-bold text-[#121212] text-center tabular-nums">
                        {row.lengthCm} cm
                      </td>
                      <td className="py-3.5 px-4 font-mono text-[11px] font-semibold text-neutral-700 text-right whitespace-nowrap">
                        {row.heightGuide}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="p-3.5 bg-[#fafafa] border border-[#e8e8e8] rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="flex items-start sm:items-center gap-2 text-neutral-600">
              <Sliders className="w-4 h-4 text-[#9A7634] shrink-0 mt-0.5 sm:mt-0" />
              <span>{SIZE_APPROX_DISCLAIMER}</span>
            </div>
            {onNavigateProfile && (
              <button
                type="button"
                onClick={onNavigateProfile}
                className="text-xs font-bold uppercase tracking-wider text-[#121212] hover:underline whitespace-nowrap cursor-pointer self-start sm:self-auto"
              >
                Configurar Mi Talla →
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
