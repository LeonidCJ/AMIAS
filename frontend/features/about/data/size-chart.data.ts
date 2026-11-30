export type CutFitKey = 'boxy' | 'oversize' | 'regular';

export interface SizeRow {
  label: string;
  chestCm: number;
  lengthCm: number;
  heightGuide: string;
  fitNote: string;
}

export interface CutSizeChartSpec {
  key: CutFitKey;
  title: string;
  shortLabel: string;
  subtitle: string;
  rows: SizeRow[];
}

export const CUT_SIZE_CHARTS: Record<CutFitKey, CutSizeChartSpec> = {
  boxy: {
    key: 'boxy',
    title: 'BOXY FIT T-Shirt',
    shortLabel: 'Boxy Fit',
    subtitle: 'Corte cuadrado amplio y largo estructurado al torso (240g).',
    rows: [
      { label: 'S', chestCm: 58, lengthCm: 64, heightGuide: '1.55 m - 1.65 m', fitNote: 'Caída boxy compacta' },
      { label: 'M', chestCm: 62, lengthCm: 67, heightGuide: '1.65 m - 1.72 m', fitNote: 'Volumen ancho balanceado' },
      { label: 'L', chestCm: 66, lengthCm: 72, heightGuide: '1.72 m - 1.82 m', fitNote: 'Silueta streetwear amplia' },
      { label: 'XL', chestCm: 70, lengthCm: 76, heightGuide: '1.82 m o más', fitNote: 'Máxima amplitud boxy' },
    ],
  },
  oversize: {
    key: 'oversize',
    title: 'Oversized T-Shirt',
    shortLabel: 'Oversize',
    subtitle: 'Hombros caídos con caída amplia y largo extendido (240g).',
    rows: [
      { label: 'S', chestCm: 58, lengthCm: 69, heightGuide: '1.55 m - 1.65 m', fitNote: 'Holgura urbana ligera' },
      { label: 'M', chestCm: 62, lengthCm: 73, heightGuide: '1.65 m - 1.75 m', fitNote: 'Corte oversize estándar' },
      { label: 'L', chestCm: 66, lengthCm: 76, heightGuide: '1.75 m - 1.85 m', fitNote: 'Caída amplia firma AMIAS' },
      { label: 'XL', chestCm: 69, lengthCm: 79, heightGuide: '1.90 m o más', fitNote: 'Largo y amplitud extra' },
    ],
  },
  regular: {
    key: 'regular',
    title: 'REGULAR T-Shirt',
    shortLabel: 'Regular',
    subtitle: 'Silueta clásica recta y cómoda para uso diario (200g).',
    rows: [
      { label: 'S', chestCm: 50, lengthCm: 65, heightGuide: '1.50 m - 1.60 m', fitNote: 'Entalle clásico ligero' },
      { label: 'M', chestCm: 53, lengthCm: 68, heightGuide: '1.60 m - 1.73 m', fitNote: 'Corte regular estándar' },
      { label: 'L', chestCm: 56, lengthCm: 70, heightGuide: '1.73 m - 1.85 m', fitNote: 'Calce cómodo tradicional' },
      { label: 'XL', chestCm: 59, lengthCm: 72, heightGuide: '1.85 m o más', fitNote: 'Amplitud recta cómoda' },
    ],
  },
};

export const ORDERED_CUT_CHARTS: CutSizeChartSpec[] = [
  CUT_SIZE_CHARTS.boxy,
  CUT_SIZE_CHARTS.oversize,
  CUT_SIZE_CHARTS.regular,
];

export const SIZE_APPROX_DISCLAIMER =
  'Estas medidas son una aproximación del tamaño real; no son exactas.';

export const DEFAULT_SIZE_CHART: SizeRow[] = CUT_SIZE_CHARTS.boxy.rows;

export function resolveCutFitKey(cutName?: string | null): CutFitKey {
  const lower = (cutName || '').toLowerCase();
  if (lower.includes('regular')) return 'regular';
  if (lower.includes('boxy') && !lower.includes('oversize boxy')) return 'boxy';
  if (lower.includes('oversize')) return 'oversize';
  return 'boxy';
}
