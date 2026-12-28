import React from 'react';
import { StorefrontShell } from '../../components/layout/StorefrontShell';
import { ProductGridSkeleton } from '../../components/ui/BrandStateViews';

export default function CatalogLoading() {
  return (
    <StorefrontShell>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 py-8 space-y-6">
        <div className="skeleton-shimmer h-36 rounded-3xl" />
        <div className="skeleton-shimmer h-12 rounded-2xl" />
        <ProductGridSkeleton count={8} />
      </div>
    </StorefrontShell>
  );
}
