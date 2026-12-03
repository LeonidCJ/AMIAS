import type { DtfArtworkAsset } from '../types/customizer.types';

function encodeSvg(svg: string): string {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const HOLIDAY_DTF_PRESETS: DtfArtworkAsset[] = [
  {
    name: 'Estrella Polar.svg',
    widthPx: 1200,
    heightPx: 1200,
    isPreset: true,
    src: encodeSvg(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240">
        <circle cx="120" cy="120" r="88" fill="none" stroke="#E6C987" stroke-width="2.5" stroke-dasharray="6 5"/>
        <path d="M120 26 L136 96 L206 120 L136 144 L120 214 L104 144 L34 120 L104 96 Z" fill="#FFFFFF" stroke="#C9A45C" stroke-width="3"/>
        <path d="M120 56 L128 110 L182 120 L128 130 L120 184 L112 130 L58 120 L112 110 Z" fill="#C9A45C"/>
        <circle cx="120" cy="120" r="10" fill="#DC2626"/>
      </svg>`,
    ),
  },
  {
    name: 'Copo Editorial.svg',
    widthPx: 1200,
    heightPx: 1200,
    isPreset: true,
    src: encodeSvg(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240">
        <g stroke="#E6C987" stroke-width="6" stroke-linecap="round" fill="none">
          <path d="M120 28 V212 M40 74 L200 166 M200 74 L40 166"/>
          <path d="M98 48 L120 70 L142 48 M98 192 L120 170 L142 192"/>
          <path d="M52 104 L78 96 L70 70 M188 136 L162 144 L170 170"/>
          <path d="M188 104 L162 96 L170 70 M52 136 L78 144 L70 170"/>
        </g>
        <polygon points="120,94 142,107 142,133 120,146 98,133 98,107" fill="#121212" stroke="#FFFFFF" stroke-width="4"/>
        <circle cx="120" cy="120" r="8" fill="#E6C987"/>
      </svg>`,
    ),
  },
  {
    name: 'Pino Minimal.svg',
    widthPx: 1200,
    heightPx: 1200,
    isPreset: true,
    src: encodeSvg(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240">
        <polygon points="120,18 222,120 120,222 18,120" fill="#121212" stroke="#E6C987" stroke-width="5"/>
        <path d="M120 56 L152 104 H136 L166 146 H74 L104 104 H88 Z" fill="#1F5B3D" stroke="#E6C987" stroke-width="3.5" stroke-linejoin="round"/>
        <rect x="112" y="146" width="16" height="24" rx="2" fill="#E6C987"/>
        <circle cx="120" cy="46" r="7" fill="#E6C987"/>
        <circle cx="110" cy="118" r="5" fill="#DC2626"/>
        <circle cx="132" cy="132" r="5" fill="#FDE68A"/>
      </svg>`,
    ),
  },
];
