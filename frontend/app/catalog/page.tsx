import type { Metadata } from 'next';
import React from 'react';
import { CatalogPageClient } from '../../features/catalog/components/CatalogPageClient';
import {
  fetchServerConcertEvents,
  fetchServerProducts,
} from '../../lib/api/server-catalog';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Catálogo de Conciertos',
  description:
    'Explora ediciones oficiales por gira y evento especial en algodón peruano 24/1 y Boxy Fit de AMIAS Textile Studio.',
};

interface CatalogPageProps {
  searchParams?: {
    tour?: string;
    cut?: string;
    q?: string;
    sort?: string;
  };
}

export default async function CatalogPage({ searchParams }: CatalogPageProps) {
  const [initialProducts, initialTours] = await Promise.all([
    fetchServerProducts(),
    fetchServerConcertEvents(),
  ]);

  return (
    <CatalogPageClient
      initialProducts={initialProducts}
      initialTours={initialTours}
      initialFilters={{
        tour: searchParams?.tour,
        cut: searchParams?.cut,
        q: searchParams?.q,
        sort: searchParams?.sort,
      }}
    />
  );
}
