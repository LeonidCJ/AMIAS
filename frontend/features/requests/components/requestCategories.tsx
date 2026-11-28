'use client';

import React from 'react';
import { Palette, Shirt, Music } from 'lucide-react';
import { RequestCategory } from '@/lib/api';

export interface RequestCategoryMeta {
  id: RequestCategory;
  label: string;
  fieldLabel: string;
  placeholder: string;
  detailsPlaceholder: string;
  icon: React.ReactNode;
}

export const REQUEST_CATEGORIES: RequestCategoryMeta[] = [
  {
    id: 'MODEL',
    label: 'Nuevo Corte',
    fieldLabel: 'Corte que te gustaría ver *',
    placeholder: 'Ej. Polera Boxy Fit con cierre o Polo Crop 240g',
    detailsPlaceholder: 'Opcional: gramaje preferido, caída o detalle de confección...',
    icon: <Shirt className="w-3.5 h-3.5" />,
  },
  {
    id: 'COLOR',
    label: 'Nuevo Color',
    fieldLabel: 'Color que te gustaría ver *',
    placeholder: 'Ej. Verde Botella, Azul Acero o Lavanda Vintage',
    detailsPlaceholder: 'Opcional: tonalidad exacta, acabado reactivo/washed o prenda ideal...',
    icon: <Palette className="w-3.5 h-3.5" />,
  },
  {
    id: 'CONCERT',
    label: 'Concierto / Gira',
    fieldLabel: 'Artista o gira que buscas *',
    placeholder: 'Ej. Oasis Live 26, Olivia Rodrigo o Linkin Park Lima',
    detailsPlaceholder: 'Opcional: fecha del concierto, estilo gráfico o tono base...',
    icon: <Music className="w-3.5 h-3.5" />,
  },
];
