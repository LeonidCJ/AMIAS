'use client';

import React, { useId } from 'react';
import { CHRISTMAS_DECOR_ENABLED } from '../../lib/config/seasonal-theme';

const HERO_SNOW = [
  { left: '4%', size: 12, duration: '11s', delay: '0s', variant: 'flake' as const },
  { left: '10%', size: 4, duration: '8.5s', delay: '-3s', variant: 'dot' as const },
  { left: '17%', size: 10, duration: '12.5s', delay: '-6s', variant: 'flake' as const },
  { left: '24%', size: 5, duration: '9.5s', delay: '-1.5s', variant: 'gold' as const },
  { left: '31%', size: 13, duration: '13s', delay: '-8s', variant: 'flake' as const },
  { left: '38%', size: 4, duration: '9s', delay: '-4s', variant: 'dot' as const },
  { left: '45%', size: 11, duration: '11.5s', delay: '-2.5s', variant: 'flake' as const },
  { left: '53%', size: 5, duration: '10s', delay: '-7s', variant: 'gold' as const },
  { left: '60%', size: 12, duration: '12s', delay: '-5s', variant: 'flake' as const },
  { left: '67%', size: 4, duration: '8.8s', delay: '-1s', variant: 'dot' as const },
  { left: '74%', size: 10, duration: '11.8s', delay: '-6.5s', variant: 'flake' as const },
  { left: '81%', size: 5, duration: '9.2s', delay: '-3.5s', variant: 'gold' as const },
  { left: '88%', size: 12, duration: '12.8s', delay: '-8.5s', variant: 'flake' as const },
  { left: '95%', size: 4, duration: '9.6s', delay: '-2s', variant: 'dot' as const },
];

const AMBIENT_SNOW = [
  { left: '6%', size: 11, duration: '15s', delay: '-2s', gold: false },
  { left: '16%', size: 9, duration: '18s', delay: '-7s', gold: true },
  { left: '28%', size: 12, duration: '16s', delay: '-11s', gold: false },
  { left: '41%', size: 10, duration: '19s', delay: '-4s', gold: true },
  { left: '54%', size: 11, duration: '15.5s', delay: '-9s', gold: false },
  { left: '68%', size: 9, duration: '17.5s', delay: '-1s', gold: true },
  { left: '80%', size: 12, duration: '16.5s', delay: '-6s', gold: false },
  { left: '92%', size: 10, duration: '18.5s', delay: '-12s', gold: true },
];

const SnowflakeGlyph: React.FC<{ size: number; className: string }> = ({ size, className }) => (
  <svg width={size} height={size} viewBox="0 0 20 20" fill="none" className={className}>
    <path
      d="M10 1.5v17M2.6 5.75l14.8 8.5M17.4 5.75l-14.8 8.5M8 3.5l2 2 2-2M8 16.5l2-2 2 2"
      stroke="currentColor"
      strokeWidth="1.25"
      strokeLinecap="round"
    />
  </svg>
);

export const ChristmasSnowOverlay: React.FC<{ density?: 'normal' | 'light' }> = ({
  density = 'normal',
}) => {
  if (!CHRISTMAS_DECOR_ENABLED) return null;
  const flakes = density === 'light' ? HERO_SNOW.filter((_, idx) => idx % 2 === 0) : HERO_SNOW;

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
      {flakes.map((p, idx) => (
        <span
          key={idx}
          style={{ left: p.left, '--snow-duration': p.duration, '--snow-delay': p.delay } as React.CSSProperties}
          className="animate-snowfall absolute -top-5"
        >
          {p.variant === 'flake' ? (
            <SnowflakeGlyph size={p.size} className="text-white/80 drop-shadow-[0_0_4px_rgba(255,255,255,0.65)]" />
          ) : (
            <span
              style={{ width: p.size, height: p.size }}
              className={`block rounded-full ${
                p.variant === 'gold'
                  ? 'bg-[#FDE68A]/85 shadow-[0_0_8px_rgba(253,230,138,0.85)]'
                  : 'bg-white/80 shadow-[0_0_6px_rgba(255,255,255,0.75)]'
              }`}
            />
          )}
        </span>
      ))}
    </div>
  );
};

export const ChristmasAmbientSnow: React.FC = () => {
  if (!CHRISTMAS_DECOR_ENABLED) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-30 overflow-hidden">
      {AMBIENT_SNOW.map((p, idx) => (
        <span
          key={idx}
          style={{ left: p.left, '--snow-duration': p.duration, '--snow-delay': p.delay } as React.CSSProperties}
          className="animate-ambient-snow absolute -top-6"
        >
          <SnowflakeGlyph
            size={p.size}
            className={p.gold ? 'text-[#C9A45C]/45' : 'text-slate-400/45'}
          />
        </span>
      ))}
    </div>
  );
};

export const ChristmasHeaderLightsStrip: React.FC = () => {
  const patternId = useId().replace(/:/g, '');
  if (!CHRISTMAS_DECOR_ENABLED) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none relative w-full h-8 -mb-8 z-30 overflow-hidden"
    >
      <svg className="w-full h-full" preserveAspectRatio="none">
        <defs>
          <pattern id={`lights-${patternId}`} width="160" height="32" patternUnits="userSpaceOnUse">
            <path d="M0 3 Q40 16 80 3 Q120 16 160 3" stroke="#0F261A" strokeWidth="3" opacity="0.6" fill="none" />
            <path d="M0 3 Q40 16 80 3 Q120 16 160 3" stroke="#D4AF37" strokeWidth="1.4" opacity="0.9" fill="none" />

            <rect x="18" y="8" width="4" height="4" rx="1" fill="#C9A45C" />
            <ellipse cx="20" cy="17" rx="3.4" ry="5.2" fill="#EF4444" className="animate-twinkle" />
            <circle cx="19" cy="15.5" r="1.1" fill="#FECACA" className="animate-twinkle" />
            <circle cx="20" cy="17" r="8" fill="#EF4444" opacity="0.26" className="animate-twinkle" />

            <rect x="58" y="8" width="4" height="4" rx="1" fill="#C9A45C" />
            <ellipse cx="60" cy="17" rx="3.4" ry="5.2" fill="#FDE047" className="animate-twinkle-alt" />
            <circle cx="59" cy="15.5" r="1.1" fill="#FFFFFF" className="animate-twinkle-alt" />
            <circle cx="60" cy="17" r="8.5" fill="#FEF08A" opacity="0.32" className="animate-twinkle-alt" />

            <rect x="98" y="8" width="4" height="4" rx="1" fill="#C9A45C" />
            <ellipse cx="100" cy="17" rx="3.4" ry="5.2" fill="#22C55E" className="animate-twinkle-slow" />
            <circle cx="99" cy="15.5" r="1.1" fill="#DCFCE7" className="animate-twinkle-slow" />
            <circle cx="100" cy="17" r="8" fill="#4ADE80" opacity="0.26" className="animate-twinkle-slow" />

            <rect x="138" y="8" width="4" height="4" rx="1" fill="#C9A45C" />
            <ellipse cx="140" cy="17" rx="3.4" ry="5.2" fill="#FFFBEB" className="animate-twinkle" />
            <circle cx="139" cy="15.5" r="1.1" fill="#FFFFFF" className="animate-twinkle" />
            <circle cx="140" cy="17" r="8.5" fill="#FDE68A" opacity="0.32" className="animate-twinkle" />
          </pattern>
        </defs>
        <rect width="100%" height="32" fill={`url(#lights-${patternId})`} />
      </svg>
    </div>
  );
};

export const ChristmasSantaSleigh: React.FC = () => {
  if (!CHRISTMAS_DECOR_ENABLED) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none absolute top-9 sm:top-11 lg:top-14 inset-x-0 h-14 sm:h-16 z-20 overflow-hidden">
      <div className="animate-santa-fly inline-flex items-center gap-2 scale-[0.82] sm:scale-100 origin-left">
        <svg width="176" height="48" viewBox="0 0 176 48" fill="none" className="drop-shadow-[0_0_10px_rgba(230,201,135,0.45)]">
          <circle cx="8" cy="24" r="1.5" fill="#FDE68A" className="animate-twinkle" />
          <circle cx="18" cy="20" r="1.8" fill="#FFFBEB" className="animate-twinkle-alt" />
          <circle cx="26" cy="27" r="1.3" fill="#E6C987" className="animate-twinkle-slow" />
          <path d="M32 35 C44 38, 68 38, 80 32 C82 31, 84 28, 82 26" stroke="#E6C987" strokeWidth="2" strokeLinecap="round" />
          <path d="M36 23 L40 33 L72 33 L77 22 L63 22 L59 27 L44 27 Z" fill="#B91C1C" stroke="#E6C987" strokeWidth="1.2" />
          <circle cx="52" cy="18" r="4.5" fill="#FDE68A" />
          <path d="M47 16 L54 9 L58 15 Z" fill="#DC2626" />
          <circle cx="54.5" cy="9" r="1.6" fill="#FFFFFF" />
          <path d="M48 21 Q52 25 56 21" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M77 26 L120 22 M78 28 L152 21" stroke="#E6C987" strokeWidth="1" opacity="0.88" />

          <g>
            <ellipse cx="115" cy="24" rx="7.5" ry="4.2" fill="#E6C987" />
            <path d="M120 21 L125 14.5 L129.5 15.5 L126 21 Z" fill="#E6C987" />
            <path d="M124 14.5 L122 9.5 M124 12.5 L127 9.5" stroke="#E6C987" strokeWidth="1.3" strokeLinecap="round" />
            <g className="animate-reindeer-back">
              <path d="M110 27 L107 36 M112.5 27 L110.5 36" stroke="#E6C987" strokeWidth="1.6" strokeLinecap="round" />
            </g>
            <g className="animate-reindeer-front">
              <path d="M117.5 27 L120.5 36 M120 26.5 L123.5 35" stroke="#E6C987" strokeWidth="1.6" strokeLinecap="round" />
            </g>
          </g>

          <g>
            <ellipse cx="148" cy="22" rx="7.5" ry="4.2" fill="#E6C987" />
            <path d="M153 19 L158 12.5 L163 13.5 L159 19 Z" fill="#E6C987" />
            <path d="M157 12.5 L155 7.5 M157 10.5 L160 7.5" stroke="#E6C987" strokeWidth="1.3" strokeLinecap="round" />
            <g className="animate-reindeer-back" style={{ animationDelay: '0.18s' }}>
              <path d="M143 25 L140 34 M145.5 25 L143.5 34" stroke="#E6C987" strokeWidth="1.6" strokeLinecap="round" />
            </g>
            <g className="animate-reindeer-front" style={{ animationDelay: '0.18s' }}>
              <path d="M150.5 25 L153.5 34 M153 24.5 L156.5 33" stroke="#E6C987" strokeWidth="1.6" strokeLinecap="round" />
            </g>
            <circle cx="163.5" cy="14" r="2.2" fill="#EF4444" className="animate-twinkle" />
          </g>
        </svg>
      </div>
    </div>
  );
};

export const ChristmasSantaHat: React.FC = () => {
  if (!CHRISTMAS_DECOR_ENABLED) return null;

  return (
    <svg
      aria-hidden="true"
      width="30"
      height="24"
      viewBox="0 0 32 26"
      fill="none"
      className="pointer-events-none absolute -top-3.5 -left-2 -rotate-12 drop-shadow-sm"
    >
      <path d="M6 19 C9 7, 19 3, 27 8 C22 10, 21 15, 22 19 Z" fill="#DC2626" stroke="#991B1B" strokeWidth="1" />
      <rect x="4" y="17.5" width="20" height="5" rx="2.5" fill="#FFFFFF" stroke="#E5E5E5" strokeWidth="0.8" />
      <circle cx="27.5" cy="9" r="3" fill="#FFFFFF" stroke="#E5E5E5" strokeWidth="0.8" />
    </svg>
  );
};

export const ChristmasCardCornerHolly: React.FC<{ position?: 'top-right' | 'top-left' }> = ({
  position = 'top-right',
}) => {
  if (!CHRISTMAS_DECOR_ENABLED) return null;
  const posClass = position === 'top-left' ? '-top-2 -left-2 -scale-x-100' : '-top-2 -right-2';

  return (
    <svg
      aria-hidden="true"
      width="34"
      height="34"
      viewBox="0 0 36 36"
      fill="none"
      className={`pointer-events-none absolute ${posClass} z-20 drop-shadow-xs transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6`}
    >
      <path
        d="M23 12 C18 7, 11 5, 5 8 C9 11, 10 14, 15 16 C18 17, 21 15, 23 12 Z"
        fill="#166534"
        stroke="#0F3D21"
        strokeWidth="1"
      />
      <path d="M21 12 L9 9.5" stroke="#4ADE80" strokeWidth="0.7" opacity="0.65" />
      <path
        d="M25 14 C29 19, 31 26, 28 32 C25 28, 22 27, 20 22 C19 19, 22 16, 25 14 Z"
        fill="#15803D"
        stroke="#0F3D21"
        strokeWidth="1"
      />
      <path d="M24.5 16 L27 28" stroke="#4ADE80" strokeWidth="0.7" opacity="0.65" />
      <circle cx="24" cy="12" r="3.1" fill="#DC2626" stroke="#7F1D1D" strokeWidth="0.8" />
      <circle cx="28" cy="14" r="2.8" fill="#B91C1C" stroke="#7F1D1D" strokeWidth="0.8" />
      <circle cx="23.5" cy="16.5" r="2.7" fill="#EF4444" stroke="#7F1D1D" strokeWidth="0.8" />
      <circle cx="23" cy="11" r="0.9" fill="#FECACA" />
      <circle cx="27.2" cy="13.2" r="0.8" fill="#FECACA" />
      <circle cx="22.8" cy="15.8" r="0.8" fill="#FECACA" />
      <circle cx="15" cy="7" r="1.4" fill="#FDE047" className="animate-twinkle" />
    </svg>
  );
};

export const ChristmasFooterPines: React.FC = () => {
  const uid = useId().replace(/:/g, '');
  if (!CHRISTMAS_DECOR_ENABLED) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none relative w-full h-9 overflow-hidden -mb-px">
      <svg className="w-full h-full" preserveAspectRatio="none">
        <defs>
          <pattern id={`pines-${uid}`} width="220" height="36" patternUnits="userSpaceOnUse">
            <path d="M18 36 L28 14 L38 36 Z" fill="#143326" opacity="0.22" />
            <path d="M24 23 L28 14 L32 23 Q28 21 24 23 Z" fill="#FFFFFF" opacity="0.7" />
            <path d="M48 36 L62 8 L76 36 Z" fill="#1B4D35" opacity="0.28" />
            <path d="M56 20 L62 8 L68 20 Q62 17 56 20 Z" fill="#FFFFFF" opacity="0.75" />
            <circle cx="62" cy="7" r="1.6" fill="#C9A45C" className="animate-twinkle" />
            <path d="M98 36 L108 18 L118 36 Z" fill="#143326" opacity="0.18" />
            <path d="M142 36 L154 11 L166 36 Z" fill="#1B4D35" opacity="0.24" />
            <path d="M149 21 L154 11 L159 21 Q154 19 149 21 Z" fill="#FFFFFF" opacity="0.7" />
            <circle cx="154" cy="9.5" r="1.5" fill="#E6C987" className="animate-twinkle-alt" />
            <path d="M186 36 L195 19 L204 36 Z" fill="#143326" opacity="0.2" />
            <circle cx="122" cy="11" r="1.2" fill="#C9A45C" opacity="0.7" className="animate-twinkle-slow" />
          </pattern>
        </defs>
        <rect width="100%" height="36" fill={`url(#pines-${uid})`} />
      </svg>
    </div>
  );
};
