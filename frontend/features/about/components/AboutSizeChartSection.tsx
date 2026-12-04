'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Ruler, Sliders } from 'lucide-react';
import {
  CUT_SIZE_CHARTS,
  CutFitKey,
  ORDERED_CUT_CHARTS,
  SIZE_APPROX_DISCLAIMER,
} from '../data/size-chart.data';
import { SizeMeasurementTable } from './SizeMeasurementTable';

interface AboutSizeChartSectionProps {
  initialCutKey?: CutFitKey;
  compact?: boolean;
  onNavigateProfile?: () => void;
  profileHref?: string;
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
  profileHref,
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

  const renderTeeDiagram = (sizeClass: string) => (
    <svg viewBox="0 0 240 232" className={sizeClass} fill="none" aria-hidden="true">
      <path
        d={CUT_SVG_PATHS[activeCut]}
        fill="#1c1c20"
        stroke="#ffffff"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <line x1="62" y1="88" x2="178" y2="88" stroke="#60a5fa" strokeWidth="2" strokeDasharray="4 3" />
      <circle cx="62" cy="88" r="2.5" fill="#60a5fa" />
      <circle cx="178" cy="88" r="2.5" fill="#60a5fa" />
      <rect x="89" y="70" width="62" height="14" rx="4" fill="#1d4ed8" />
      <text x="120" y="80" textAnchor="middle" fill="#ffffff" fontSize="8.5" fontWeight="bold" fontFamily="monospace">
        ANCHO
      </text>

      <line x1="88" y1="30" x2="88" y2="200" stroke="#E6C987" strokeWidth="2" strokeDasharray="4 3" />
      <circle cx="88" cy="30" r="2.5" fill="#E6C987" />
      <circle cx="88" cy="200" r="2.5" fill="#E6C987" />
      <rect x="94" y="158" width="54" height="14" rx="4" fill="#E6C987" />
      <text x="121" y="168" textAnchor="middle" fill="#121212" fontSize="8.5" fontWeight="bold" fontFamily="monospace">
        LARGO
      </text>
    </svg>
  );

  const sizePills = (
    <div className="flex items-center gap-1">
      {sizeRows.map((s) => (
        <button
          key={s.label}
          type="button"
          onClick={() => setActiveSizePreview(s.label)}
          className={`px-2 py-1 rounded-lg text-[11px] font-mono font-bold cursor-pointer transition ${
            highlightedSize.label === s.label
              ? 'bg-[#E6C987] text-[#121212]'
              : 'bg-white/10 text-neutral-300 hover:bg-white/20'
          }`}
        >
          {s.label}
        </button>
      ))}
    </div>
  );

  const metricBadges = (
    <div className="grid grid-cols-2 gap-2.5 text-center sm:text-left font-mono">
      <div className="rounded-xl bg-white/5 border border-blue-400/30 p-2.5">
        <span className="text-[10px] uppercase text-blue-300 block">Ancho</span>
        <strong className="text-base text-white tabular-nums">{highlightedSize.chestCm} cm</strong>
      </div>
      <div className="rounded-xl bg-white/5 border border-[#E6C987]/35 p-2.5">
        <span className="text-[10px] uppercase text-[#E6C987] block">Largo</span>
        <strong className="text-base text-white tabular-nums">{highlightedSize.lengthCm} cm</strong>
      </div>
    </div>
  );

  const fitDetails = (
    <div className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-[11px] font-mono space-y-1">
      <div className="flex justify-between gap-2">
        <span className="text-neutral-400">Altura:</span>
        <strong className="text-[#E6C987]">{highlightedSize.heightGuide}</strong>
      </div>
      <div className="flex justify-between gap-2">
        <span className="text-neutral-400">Calce:</span>
        <strong className="text-white text-right">{highlightedSize.fitNote}</strong>
      </div>
    </div>
  );

  return (
    <section
      id={!compact ? 'tabla-tallas' : undefined}
      className={
        compact
          ? 'space-y-4 bg-white font-sans'
          : 'scroll-mt-24 border-2 border-[#121212] rounded-3xl p-4 sm:p-10 space-y-6 sm:space-y-7 bg-white shadow-sm'
      }
    >
      <div className="flex flex-col items-center text-center gap-4 border-b border-[#e8e8e8] pb-5">
        <div className="space-y-2 max-w-xl mx-auto">
          <div className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-full bg-[#FAF6EC] border border-[#E6C987]/70 text-[9.5px] sm:text-[10px] font-mono uppercase tracking-[0.11em] sm:tracking-[0.16em] text-[#8A6728] font-bold">
            <Ruler className="w-3 h-3 text-[#9A7634] shrink-0" />
            <span>TABLA OFICIAL AMIAS · 3 CORTES DISPONIBLES</span>
          </div>
          <h2
            className={`font-display font-extrabold tracking-tight text-[#121212] ${
              compact ? 'text-xl sm:text-2xl' : 'text-2xl sm:text-[28px]'
            }`}
          >
            {cutSpec.title}
          </h2>
          <p className="text-xs sm:text-[13px] text-neutral-500 leading-relaxed max-w-md mx-auto">
            {cutSpec.subtitle}
          </p>
        </div>

        <div
          className={`grid grid-cols-3 gap-1 bg-[#f4f4f5] p-1 rounded-xl border border-[#e5e5e5] w-full ${
            compact ? 'max-w-sm' : 'max-w-md'
          }`}
        >
          {ORDERED_CUT_CHARTS.map((chart) => (
            <button
              key={chart.key}
              type="button"
              onClick={() => setActiveCut(chart.key)}
              className={`px-3 py-2 rounded-lg text-xs font-bold whitespace-nowrap transition cursor-pointer ${
                activeCut === chart.key
                  ? 'bg-[#121212] text-[#E6C987] shadow-2xs'
                  : 'text-neutral-600 hover:text-[#121212]'
              }`}
            >
              {chart.shortLabel}
            </button>
          ))}
        </div>
      </div>

      {compact ? (
        <div className="space-y-4">
          <div className="bg-[#121212] text-white rounded-2xl p-4 sm:p-5 space-y-3.5">
            <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
              <span className="text-[10px] font-mono uppercase tracking-widest text-[#E6C987] font-bold">
                {cutSpec.shortLabel} · TALLA {highlightedSize.label}
              </span>
              {sizePills}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
              <div className="sm:col-span-5 flex justify-center">{renderTeeDiagram('w-32 h-32')}</div>
              <div className="sm:col-span-7 space-y-2.5">
                {metricBadges}
                {fitDetails}
              </div>
            </div>
          </div>

          <SizeMeasurementTable
            rows={sizeRows}
            highlightedLabel={highlightedSize.label}
            compact
            onSelectSize={setActiveSizePreview}
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-4 bg-[#121212] text-white rounded-3xl p-5 flex flex-col items-center space-y-4">
            <div className="w-full flex items-center justify-between text-[10px] font-mono text-neutral-400 border-b border-white/10 pb-2.5">
              <span>{cutSpec.shortLabel.toUpperCase()}</span>
              {sizePills}
            </div>
            {renderTeeDiagram('w-44 h-44')}
            <div className="w-full">{metricBadges}</div>
            {fitDetails}
          </div>

          <div className="lg:col-span-8">
            <SizeMeasurementTable
              rows={sizeRows}
              highlightedLabel={highlightedSize.label}
              onSelectSize={setActiveSizePreview}
            />
          </div>
        </div>
      )}

      <div className="p-3.5 bg-[#fafafa] border border-[#e8e8e8] rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div className="flex items-start sm:items-center gap-2 text-neutral-600">
          <Sliders className="w-4 h-4 text-[#9A7634] shrink-0 mt-0.5 sm:mt-0" />
          <span>{SIZE_APPROX_DISCLAIMER}</span>
        </div>
        {profileHref ? (
          <Link
            href={profileHref}
            className="text-xs font-bold uppercase tracking-wider text-[#121212] hover:underline whitespace-nowrap self-start sm:self-auto"
          >
            Configurar Mi Talla →
          </Link>
        ) : onNavigateProfile ? (
          <button
            type="button"
            onClick={onNavigateProfile}
            className="text-xs font-bold uppercase tracking-wider text-[#121212] hover:underline whitespace-nowrap cursor-pointer self-start sm:self-auto"
          >
            Configurar Mi Talla →
          </button>
        ) : null}
      </div>
    </section>
  );
};
