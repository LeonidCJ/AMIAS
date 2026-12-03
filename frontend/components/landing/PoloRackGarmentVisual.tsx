import React, { useId, useState } from 'react';
import { BrandImage } from '../ui/BrandImage';

interface PoloRackGarmentVisualProps {
  hexColor: string;
  isDark: boolean;
  isActive: boolean;
  cutVariant?: 'boxy' | 'regular';
  imageUrl?: string | null;
  name?: string;
  eventName?: string;
}

export const PoloRackGarmentVisual: React.FC<PoloRackGarmentVisualProps> = ({
  hexColor,
  isDark,
  isActive,
  cutVariant = 'boxy',
  imageUrl,
  name,
  eventName,
}) => {
  const [imgBroken, setImgBroken] = useState(false);
  const uid = useId().replace(/:/g, '');
  const strokeColor = isDark ? '#27272a' : '#d4d4d8';
  const seamColor = isDark ? 'rgba(255,255,255,0.16)' : 'rgba(18,18,18,0.14)';
  const collarInner = isDark ? '#050505' : '#e4e4e7';

  if (isActive) {
    if (imageUrl && !imgBroken) {
      return (
        <div className="relative w-[150px] sm:w-[168px] h-44 sm:h-48 lg:h-52 rounded-2xl overflow-hidden border border-[#C9A45C] bg-[#fafafa] shadow-[0_14px_24px_rgba(0,0,0,0.14)] transition-all duration-300">
          <BrandImage
            src={imageUrl}
            alt={name || 'Polo de concierto AMIAS'}
            fill
            sizes="168px"
            onError={() => setImgBroken(true)}
            className="object-cover"
          />
        </div>
      );
    }

    const sleeveWide = cutVariant === 'boxy';
    return (
      <svg
        viewBox="0 0 220 240"
        className="w-full max-w-[156px] sm:max-w-[172px] h-44 sm:h-48 lg:h-52 drop-shadow-[0_12px_16px_rgba(0,0,0,0.12)] transition-all duration-300"
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`front-shade-${uid}`} x1="0" y1="0" x2="1" y2="0.4">
            <stop offset="0%" stopColor="#ffffff" stopOpacity={isDark ? '0.08' : '0.35'} />
            <stop offset="48%" stopColor="#000000" stopOpacity="0" />
            <stop offset="100%" stopColor="#000000" stopOpacity={isDark ? '0.28' : '0.12'} />
          </linearGradient>
        </defs>

        <path
          d="M 80 24 Q 110 33 140 24 C 132 45, 88 45, 80 24 Z"
          fill={collarInner}
          stroke={strokeColor}
          strokeWidth="1.5"
        />

        <path
          d={
            sleeveWide
              ? 'M 78 24 C 90 46, 130 46, 142 24 L 176 34 L 210 86 L 182 114 L 166 94 L 166 212 Q 110 217 54 212 L 54 94 L 38 114 L 10 86 L 44 34 Z'
              : 'M 80 24 C 90 46, 130 46, 140 24 L 170 33 L 200 76 L 176 104 L 162 88 L 162 212 Q 110 216 58 212 L 58 88 L 44 104 L 20 76 L 50 33 Z'
          }
          fill={hexColor}
          stroke={strokeColor}
          strokeWidth="2"
          strokeLinejoin="round"
        />

        <path
          d={
            sleeveWide
              ? 'M 78 24 C 90 46, 130 46, 142 24 L 176 34 L 210 86 L 182 114 L 166 94 L 166 212 Q 110 217 54 212 L 54 94 L 38 114 L 10 86 L 44 34 Z'
              : 'M 80 24 C 90 46, 130 46, 140 24 L 170 33 L 200 76 L 176 104 L 162 88 L 162 212 Q 110 216 58 212 L 58 88 L 44 104 L 20 76 L 50 33 Z'
          }
          fill={`url(#front-shade-${uid})`}
        />

        <path
          d="M 74 26 C 86 52, 134 52, 146 26 M 56 205 Q 110 210 164 205"
          stroke={seamColor}
          strokeWidth="1.5"
          strokeDasharray="3 2"
        />

        {eventName && (
          <text
            x="110"
            y="112"
            textAnchor="middle"
            fill={isDark ? '#E6C987' : '#121212'}
            fontSize="10"
            fontWeight="700"
            letterSpacing="1.2"
          >
            {eventName.split('-')[0].trim().toUpperCase().slice(0, 14)}
          </text>
        )}
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 110 240"
      className="w-full max-w-[78px] sm:max-w-[92px] h-44 sm:h-48 lg:h-52 drop-shadow-[0_8px_12px_rgba(0,0,0,0.08)] transition-all duration-300"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`side-shade-${uid}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#ffffff" stopOpacity={isDark ? '0.09' : '0.32'} />
          <stop offset="55%" stopColor="#000000" stopOpacity="0" />
          <stop offset="100%" stopColor="#000000" stopOpacity={isDark ? '0.36' : '0.14'} />
        </linearGradient>
      </defs>

      <path
        d="M 44 20 C 56 17, 65 20, 70 28 L 78 46 L 83 210 Q 55 215 24 209 L 30 50 Q 34 26 44 20 Z"
        fill={hexColor}
        stroke={strokeColor}
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M 44 20 C 56 17, 65 20, 70 28 L 78 46 L 83 210 Q 55 215 24 209 L 30 50 Q 34 26 44 20 Z"
        fill={`url(#side-shade-${uid})`}
      />

      <path
        d={
          cutVariant === 'boxy'
            ? 'M 46 38 C 63 40, 74 54, 75 72 L 73 122 Q 55 126 39 120 L 39 62 Q 39 44 46 38 Z'
            : 'M 48 38 C 62 40, 72 52, 72 68 L 70 108 Q 55 111 41 106 L 41 60 Q 41 44 48 38 Z'
        }
        fill={hexColor}
        stroke={seamColor}
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <path
        d={
          cutVariant === 'boxy'
            ? 'M 46 38 C 63 40, 74 54, 75 72 L 73 122 Q 55 126 39 120 L 39 62 Q 39 44 46 38 Z'
            : 'M 48 38 C 62 40, 72 52, 72 68 L 70 108 Q 55 111 41 106 L 41 60 Q 41 44 48 38 Z'
        }
        fill={`url(#side-shade-${uid})`}
      />

      <path
        d="M 40 25 Q 55 30 68 27 M 26 202 Q 55 207 81 203"
        stroke={seamColor}
        strokeWidth="1.2"
        strokeDasharray="2.5 2"
      />
    </svg>
  );
};
