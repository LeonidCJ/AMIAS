'use client';

import React, { useId } from 'react';
import { CHRISTMAS_DECOR_ENABLED } from '../../lib/config/seasonal-theme';

/**
 * Capa trasera (z-0): espirales de pino que pasan POR DETRÁS de la barra dorada del perchero.
 */
export const ChristmasRackGarlandBack: React.FC = () => {
  const uid = useId().replace(/:/g, '');
  if (!CHRISTMAS_DECOR_ENABLED) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none absolute -top-5 inset-x-0 h-[56px] z-0">
      <svg className="w-full h-full overflow-visible" preserveAspectRatio="none">
        <defs>
          <pattern id={`coil-back-${uid}`} width="200" height="56" patternUnits="userSpaceOnUse">
            <path
              d="M90 36 C115 36, 138 14, 172 14"
              stroke="#0A2316"
              strokeWidth="16"
              strokeLinecap="round"
              fill="none"
            />
            <path
              d="M90 36 C115 36, 138 14, 172 14"
              stroke="#123A27"
              strokeWidth="10"
              strokeDasharray="6 5"
              strokeLinecap="round"
              fill="none"
            />
            <path
              d="M110 30 L105 40 M126 24 L123 34 M142 18 L140 8 M158 14 L158 5"
              stroke="#174730"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </pattern>
        </defs>
        <rect width="100%" height="56" fill={`url(#coil-back-${uid})`} />
      </svg>
    </div>
  );
};

/**
 * Capa delantera (z-20): espirales de pino frondoso que cruzan POR DELANTE de la barra dorada,
 * con lazos rojos, esferas perladas/rubí y micro-luces LED cálidas titilando.
 */
export const ChristmasRackGarlandFront: React.FC = () => {
  const uid = useId().replace(/:/g, '');
  if (!CHRISTMAS_DECOR_ENABLED) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none absolute -top-5 inset-x-0 h-[56px] z-20">
      <svg className="w-full h-full overflow-visible" preserveAspectRatio="none">
        <defs>
          <radialGradient id={`pearl-${uid}`} cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="65%" stopColor="#E5E7EB" />
            <stop offset="100%" stopColor="#9CA3AF" />
          </radialGradient>
          <radialGradient id={`ruby-${uid}`} cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#FCA5A5" />
            <stop offset="38%" stopColor="#DC2626" />
            <stop offset="100%" stopColor="#7F1D1D" />
          </radialGradient>
          <radialGradient id={`glow-${uid}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFFBEB" stopOpacity="1" />
            <stop offset="48%" stopColor="#FDE047" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#FDE047" stopOpacity="0" />
          </radialGradient>

          <pattern id={`coil-front-${uid}`} width="200" height="56" patternUnits="userSpaceOnUse">
            <path
              d="M-28 14 C16 14, 42 36, 94 36"
              stroke="#0F301F"
              strokeWidth="16"
              strokeLinecap="round"
              fill="none"
            />
            <path
              d="M172 14 C216 14, 242 36, 294 36"
              stroke="#0F301F"
              strokeWidth="16"
              strokeLinecap="round"
              fill="none"
            />
            <path
              d="M-28 14 C16 14, 42 35, 94 35"
              stroke="#1B5237"
              strokeWidth="11"
              strokeDasharray="9 5"
              strokeLinecap="round"
              fill="none"
            />
            <path
              d="M172 14 C216 14, 242 35, 294 35"
              stroke="#1B5237"
              strokeWidth="11"
              strokeDasharray="9 5"
              strokeLinecap="round"
              fill="none"
            />
            <path
              d="M-28 13 C16 13, 42 33, 94 33"
              stroke="#2C7A52"
              strokeWidth="5.5"
              strokeDasharray="4 6"
              strokeLinecap="round"
              fill="none"
            />
            <path
              d="M172 13 C216 13, 242 33, 294 33"
              stroke="#2C7A52"
              strokeWidth="5.5"
              strokeDasharray="4 6"
              strokeLinecap="round"
              fill="none"
            />

            <path
              d="M8 14 L3 6 M24 18 L20 9 M40 24 L37 15 M56 30 L55 21 M74 35 L75 26 M18 22 L12 31 M36 28 L31 38 M58 36 L54 45 M82 37 L80 46 M182 14 L177 6 M196 17 L193 8"
              stroke="#226643"
              strokeWidth="2.1"
              strokeLinecap="round"
            />

            <path
              d="M-28 16 C18 17, 44 39, 94 39"
              stroke="#D4AF37"
              strokeWidth="1.2"
              opacity="0.9"
              fill="none"
            />
            <path
              d="M172 16 C218 17, 244 39, 294 39"
              stroke="#D4AF37"
              strokeWidth="1.2"
              opacity="0.9"
              fill="none"
            />

            <circle cx="28" cy="22" r="4.8" fill={`url(#pearl-${uid})`} />
            <circle cx="62" cy="34" r="4.5" fill={`url(#ruby-${uid})`} />
            <circle cx="88" cy="36" r="4.8" fill={`url(#pearl-${uid})`} />
            <circle cx="192" cy="18" r="4.5" fill={`url(#ruby-${uid})`} />

            <circle cx="14" cy="15" r="7" fill={`url(#glow-${uid})`} className="animate-twinkle" />
            <circle cx="14" cy="15" r="2.1" fill="#FFFBEB" className="animate-twinkle" />
            <circle cx="46" cy="27" r="7.5" fill={`url(#glow-${uid})`} className="animate-twinkle-alt" />
            <circle cx="46" cy="27" r="2.2" fill="#FEF08A" className="animate-twinkle-alt" />
            <circle cx="76" cy="35" r="7" fill={`url(#glow-${uid})`} className="animate-twinkle-slow" />
            <circle cx="76" cy="35" r="2.1" fill="#FFFBEB" className="animate-twinkle-slow" />
            <circle cx="176" cy="14" r="7" fill={`url(#glow-${uid})`} className="animate-twinkle" />
            <circle cx="176" cy="14" r="2.1" fill="#FEF08A" className="animate-twinkle" />

            <g transform="translate(174, 15)">
              <path d="M-2 3 L-9 27 L-4 24 L1 29 L3 4 Z" fill="#991B1B" />
              <path d="M2 3 L9 27 L4 24 L-1 29 L-3 4 Z" fill="#B91C1C" />
              <path d="M0 0 C-10 -9, -15 -2, -11 4 C-8 7, -3 4, 0 2 Z" fill="#DC2626" stroke="#7F1D1D" strokeWidth="0.9" />
              <path d="M0 0 C10 -9, 15 -2, 11 4 C8 7, 3 4, 0 2 Z" fill="#DC2626" stroke="#7F1D1D" strokeWidth="0.9" />
              <circle cx="0" cy="1.5" r="3.3" fill="#EF4444" stroke="#7F1D1D" strokeWidth="0.9" />
            </g>
          </pattern>
        </defs>
        <rect width="100%" height="56" fill={`url(#coil-front-${uid})`} />
      </svg>
    </div>
  );
};
