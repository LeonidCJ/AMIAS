import { getCachedStoreWhatsAppNumber } from '../../../lib/utils/store-contact';

export type DtfSide = 'front' | 'back';

export type DtfZoneId = string;

export type GarmentSilhouetteId = 'boxy' | 'oversize' | 'regular' | 'hoodie';

export interface CustomizerCutOption {
  id: string;
  name: string;
  grammageGsm: number;
  silhouette: GarmentSilhouetteId;
  basePrice: number;
}

export interface CustomizerColorOption {
  id: string;
  name: string;
  hexCode: string;
}

export interface CustomizerSizeOption {
  id: string;
  label: string;
  chestCm: number;
  lengthCm: number;
  shoulderCm: number;
}

export interface DtfZoneSpec {
  id: DtfZoneId;
  label: string;
  dimensionsCm: string;
  side: DtfSide;
  extraPricePen: number;
  /** Caja de impresión dentro del viewBox SVG 400x460 */
  box: { x: number; y: number; width: number; height: number };
}

export interface DtfPlacementState {
  x: number;
  y: number;
  scale: number;
  rotation: number;
}

export interface DtfArtworkAsset {
  name: string;
  src: string;
  widthPx: number;
  heightPx: number;
  isPreset: boolean;
}

export const DTF_PRINT_ZONES: Record<DtfZoneId, DtfZoneSpec> = {
  pocket_10x10: {
    id: 'pocket_10x10',
    label: 'Bolsillo (10×10 cm)',
    dimensionsCm: '10 × 10 cm',
    side: 'front',
    extraPricePen: 12,
    box: { x: 132, y: 68, width: 32, height: 32 },
  },
  chest_a4: {
    id: 'chest_a4',
    label: 'Pecho (A4)',
    dimensionsCm: '21 × 29.7 cm',
    side: 'front',
    extraPricePen: 22,
    box: { x: 85, y: 66, width: 70, height: 96 },
  },
  back_a3: {
    id: 'back_a3',
    label: 'Espalda (A3)',
    dimensionsCm: '29.7 × 42 cm',
    side: 'back',
    extraPricePen: 32,
    box: { x: 78, y: 54, width: 84, height: 118 },
  },
};

export const FALLBACK_CUSTOMIZER_CUTS: CustomizerCutOption[] = [
  { id: 'cut-boxy-fit-240', name: 'Jersey Algodón 20/1 Boxy Fit', grammageGsm: 240, silhouette: 'boxy', basePrice: 69 },
  { id: 'cut-oversize', name: 'Jersey Algodón 20/1 Oversize', grammageGsm: 240, silhouette: 'oversize', basePrice: 69 },
  { id: 'cut-regular', name: 'Jersey Algodón 24/1 Regular Fit', grammageGsm: 200, silhouette: 'regular', basePrice: 55 },
];

export const FALLBACK_CUSTOMIZER_COLORS: CustomizerColorOption[] = [
  { id: 'col-black', name: 'Negro Reactive Special', hexCode: '#0B0B0B' },
  { id: 'col-white', name: 'Blanco Óptico', hexCode: '#F8FAFC' },
  { id: 'col-indigo', name: 'Azul Índigo Reactivo', hexCode: '#1F2937' },
  { id: 'col-beige', name: 'Beige Crudo Vintage', hexCode: '#D8CCC0' },
];

export const FALLBACK_CUSTOMIZER_SIZES: CustomizerSizeOption[] = [
  { id: 'size-s', label: 'S', chestCm: 56, lengthCm: 70, shoulderCm: 22 },
  { id: 'size-m', label: 'M', chestCm: 59, lengthCm: 73, shoulderCm: 23 },
  { id: 'size-l', label: 'L', chestCm: 62, lengthCm: 76, shoulderCm: 24 },
  { id: 'size-xl', label: 'XL', chestCm: 65, lengthCm: 79, shoulderCm: 25 },
];

function svgToDataUri(svg: string): string {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const PRESET_DTF_ARTWORKS: DtfArtworkAsset[] = [
  {
    name: 'Monograma Minimal.svg',
    widthPx: 1000,
    heightPx: 1000,
    isPreset: true,
    src: svgToDataUri(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" fill="none" stroke="#FFFFFF" stroke-width="2.2">
        <polygon points="60,12 108,60 60,108 12,60"/>
        <circle cx="60" cy="60" r="22"/>
        <text x="60" y="65" text-anchor="middle" font-family="Arial,sans-serif" font-weight="800" font-size="14" letter-spacing="2" fill="#FFFFFF" stroke="none">DTF</text>
      </svg>`,
    ),
  },
  {
    name: 'Sello Estudio.svg',
    widthPx: 1200,
    heightPx: 1200,
    isPreset: true,
    src: svgToDataUri(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
        <rect x="20" y="34" width="160" height="132" rx="14" fill="#18181B" stroke="#FFFFFF" stroke-width="3"/>
        <text x="100" y="88" text-anchor="middle" font-family="Arial,sans-serif" font-weight="900" font-size="22" letter-spacing="3" fill="#FFFFFF">CUSTOM</text>
        <line x1="44" y1="104" x2="156" y2="104" stroke="#71717A" stroke-width="2"/>
        <text x="100" y="134" text-anchor="middle" font-family="monospace" font-weight="700" font-size="13" letter-spacing="2" fill="#E4E4E7">DTF STUDIO</text>
      </svg>`,
    ),
  },
];

export function inferCutConfig(rawCut: { id: string; name: string; grammageGsm: number; basePrice?: number }): CustomizerCutOption {
  const lower = rawCut.name.toLowerCase();
  const silhouette: GarmentSilhouetteId = lower.includes('hoodie') || lower.includes('polera')
    ? 'hoodie'
    : lower.includes('regular')
    ? 'regular'
    : lower.includes('boxy') && !lower.includes('oversize')
    ? 'boxy'
    : 'oversize';

  const fallbackBase = silhouette === 'hoodie' ? 95 : silhouette === 'regular' ? 55 : 69;
  const basePrice = rawCut.basePrice && Number(rawCut.basePrice) > 0 ? Number(rawCut.basePrice) : fallbackBase;
  return {
    id: rawCut.id,
    name: rawCut.name,
    grammageGsm: Number(rawCut.grammageGsm) || 240,
    silhouette,
    basePrice,
  };
}

export function resolveZoneSvgBox(code: string, side: DtfSide) {
  if (DTF_PRINT_ZONES[code]) return DTF_PRINT_ZONES[code].box;
  if (code.includes('pocket') || code.includes('bolsillo')) return DTF_PRINT_ZONES.pocket_10x10.box;
  return side === 'back' ? DTF_PRINT_ZONES.back_a3.box : DTF_PRINT_ZONES.chest_a4.box;
}

export function mapBackendPrintZonesToSpecs(
  rows: { code: string; label: string; dimensionsCm: string; side: 'front' | 'back'; extraPrice: number }[],
): DtfZoneSpec[] {
  return rows.map((r) => ({
    id: r.code,
    label: r.label,
    dimensionsCm: r.dimensionsCm,
    side: r.side === 'back' ? 'back' : 'front',
    extraPricePen: Number(r.extraPrice || 0),
    box: resolveZoneSvgBox(r.code, r.side === 'back' ? 'back' : 'front'),
  }));
}

export function calculateDynamicZonePrice(cutBasePrice: number, zoneExtraPrice: number, quantity: number) {
  const qty = Math.max(1, Math.min(500, Math.trunc(Number(quantity) || 1)));
  const grossUnitPrice = Number((cutBasePrice + zoneExtraPrice).toFixed(2));
  const discountPercent = qty >= 25 ? 15 : qty >= 10 ? 10 : 0;
  const unitPrice = Number((grossUnitPrice * (1 - discountPercent / 100)).toFixed(2));
  return {
    cutBasePrice,
    zoneExtraPrice,
    grossUnitPrice,
    discountPercent,
    unitPrice,
    quantity: qty,
    subtotalBeforeDiscount: Number((grossUnitPrice * qty).toFixed(2)),
    totalPrice: Number((unitPrice * qty).toFixed(2)),
  };
}

export function getShortCutLabel(cut: CustomizerCutOption): string {
  const cleaned = cut.name
    .replace(/^Jersey\s+Algod[oó]n\s*\d+\/\d+\s*/i, '')
    .replace(/^Heavyweight\s+Fleece\s+/i, '')
    .trim();
  if (cleaned) return cleaned;
  if (cut.silhouette === 'hoodie') return 'Hoodie 30/1';
  if (cut.silhouette === 'regular') return 'Regular Fit';
  if (cut.silhouette === 'boxy') return 'Boxy Fit';
  return 'Oversize';
}

export function getShortColorLabel(color: CustomizerColorOption): string {
  const lower = color.name.toLowerCase();
  if (lower.includes('índigo') || lower.includes('indigo')) return 'Índigo';
  return color.name.split(' ')[0];
}

export function getDefaultPlacementForZone(zoneOrId: DtfZoneSpec | DtfZoneId): DtfPlacementState {
  const box = typeof zoneOrId === 'string'
    ? (DTF_PRINT_ZONES[zoneOrId] || DTF_PRINT_ZONES.chest_a4).box
    : zoneOrId.box;
  return {
    x: Math.round(box.x + box.width / 2),
    y: Math.round(box.y + box.height / 2),
    scale: 0.78,
    rotation: 0,
  };
}

export function clampPlacementToZone(zoneOrId: DtfZoneSpec | DtfZoneId, next: DtfPlacementState): DtfPlacementState {
  const box = typeof zoneOrId === 'string'
    ? (DTF_PRINT_ZONES[zoneOrId] || DTF_PRINT_ZONES.chest_a4).box
    : zoneOrId.box;
  const minX = box.x + 8;
  const maxX = box.x + box.width - 8;
  const minY = box.y + 8;
  const maxY = box.y + box.height - 8;
  return {
    x: Math.min(maxX, Math.max(minX, Math.round(next.x))),
    y: Math.min(maxY, Math.max(minY, Math.round(next.y))),
    scale: Math.min(1.35, Math.max(0.3, Number(next.scale.toFixed(2)))),
    rotation: Math.min(180, Math.max(-180, Math.round(next.rotation))),
  };
}

export function isHexColorLight(hex: string): boolean {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return false;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.68;
}

export function buildCustomizerWhatsAppUrl(params: {
  cut: CustomizerCutOption; color: CustomizerColorOption; size: CustomizerSizeOption;
  zone: DtfZoneSpec; placement: DtfPlacementState; artworkName: string;
  unitPricePen: number; quantity: number;
}): string {
  const total = (params.unitPricePen * params.quantity).toFixed(2);
  const lines = [
    '*¡Hola AMIAS Textile Studio!*', '',
    'Solicito confección personalizada configurada en el Lienzo SVG:',
    `• *Silueta:* ${params.cut.name} (${params.cut.grammageGsm}g)`,
    `• *Color Reactivo:* ${params.color.name} (${params.color.hexCode.toUpperCase()})`,
    `• *Talla:* ${params.size.label} (${params.size.chestCm}×${params.size.lengthCm} cm)`,
    `• *Área DTF:* ${params.zone.label} (${params.zone.side === 'front' ? 'Frente' : 'Espalda'})`,
    `• *Arte:* ${params.artworkName} | Escala: ${Math.round(params.placement.scale * 100)}% | Rotación: ${params.placement.rotation}°`,
    `• *Cantidad:* ${params.quantity} unidad(es)`,
    `• *Total Estimado:* S/ ${total} PEN`,
  ];
  return `https://wa.me/${getCachedStoreWhatsAppNumber()}?text=${encodeURIComponent(lines.join('\n'))}`;
}

export function getGarmentSvgBodyPath(silhouette: GarmentSilhouetteId, side: DtfSide = 'front'): string {
  const isBack = side === 'back';
  if (silhouette === 'regular') {
    const neck = isBack ? 'M 88 28 Q 120 39 152 28' : 'M 88 28 C 96 48, 144 48, 152 28';
    return `${neck} L 184 36 L 222 76 L 196 112 L 176 96 L 176 210 Q 120 214 64 210 L 64 96 L 44 112 L 18 76 L 56 36 Z`;
  }
  if (silhouette === 'hoodie') {
    const neck = isBack ? 'M 86 32 Q 120 40 154 32' : 'M 86 32 C 98 50, 142 50, 154 32';
    return `${neck} L 188 40 L 226 106 L 200 120 L 182 90 L 182 212 Q 120 216 58 212 L 58 90 L 40 120 L 14 106 L 52 40 Z`;
  }
  if (silhouette === 'boxy') {
    const neck = isBack ? 'M 88 28 Q 120 39 152 28' : 'M 88 28 C 96 46, 144 46, 152 28';
    return `${neck} L 192 38 L 228 84 L 200 114 L 182 94 L 182 198 Q 120 202 58 198 L 58 94 L 40 114 L 12 84 L 48 38 Z`;
  }
  const neck = isBack ? 'M 86 28 Q 120 39 154 28' : 'M 86 28 C 96 48, 144 48, 154 28';
  return `${neck} L 190 38 L 228 86 L 200 118 L 182 96 L 182 212 Q 120 216 58 212 L 58 96 L 40 118 L 12 86 L 50 38 Z`;
}

export function downloadSvgElementMockup(svgEl: SVGSVGElement | null, filename: string): void {
  if (!svgEl || typeof window === 'undefined') return;
  const blob = new Blob([new XMLSerializer().serializeToString(svgEl)], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = Object.assign(document.createElement('a'), { href: url, download: filename });
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
