export interface SizeRow {
  label: string;
  chestCm: number;
  lengthCm: number;
  shoulderCm: number;
  heightGuide: string;
  weightGuide: string;
  fitNote: string;
}

export const DEFAULT_SIZE_CHART: SizeRow[] = [
  {
    label: 'S',
    chestCm: 56,
    lengthCm: 70,
    shoulderCm: 22,
    heightGuide: '1.60 m – 1.70 m',
    weightGuide: '55 – 68 kg',
    fitNote: 'Caída estructurada a la cadera',
  },
  {
    label: 'M',
    chestCm: 59,
    lengthCm: 73,
    shoulderCm: 23,
    heightGuide: '1.70 m – 1.78 m',
    weightGuide: '68 – 78 kg',
    fitNote: 'Holgura urbana balanceada',
  },
  {
    label: 'L',
    chestCm: 62,
    lengthCm: 76,
    shoulderCm: 24,
    heightGuide: '1.78 m – 1.85 m',
    weightGuide: '78 – 90 kg',
    fitNote: 'Silueta Boxy Oversize firma AMIAS',
  },
  {
    label: 'XL',
    chestCm: 65,
    lengthCm: 79,
    shoulderCm: 25,
    heightGuide: '+1.85 m',
    weightGuide: '90 – 108 kg',
    fitNote: 'Máxima amplitud de torso y manga',
  },
];

export const META_BY_LABEL: Record<
  string,
  { heightGuide: string; weightGuide: string; fitNote: string }
> = {
  S: {
    heightGuide: '1.60 m – 1.70 m',
    weightGuide: '55 – 68 kg',
    fitNote: 'Caída estructurada a la cadera',
  },
  M: {
    heightGuide: '1.70 m – 1.78 m',
    weightGuide: '68 – 78 kg',
    fitNote: 'Holgura urbana balanceada',
  },
  L: {
    heightGuide: '1.78 m – 1.85 m',
    weightGuide: '78 – 90 kg',
    fitNote: 'Silueta Boxy Oversize firma AMIAS',
  },
  XL: {
    heightGuide: '+1.85 m',
    weightGuide: '90 – 108 kg',
    fitNote: 'Máxima amplitud de torso y manga',
  },
};
