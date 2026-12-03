import React from 'react';
import { HomePageClient } from '../features/home/components/HomePageClient';
import {
  fetchServerDeliveriesShowcase,
  fetchServerProducts,
} from '../lib/api/server-catalog';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [initialProducts, initialDeliveries] = await Promise.all([
    fetchServerProducts(),
    fetchServerDeliveriesShowcase(),
  ]);

  return (
    <HomePageClient
      initialProducts={initialProducts}
      initialDeliveries={initialDeliveries}
    />
  );
}
