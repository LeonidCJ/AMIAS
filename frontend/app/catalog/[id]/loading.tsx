import React from 'react';
import { StorefrontShell } from '../../../components/layout/StorefrontShell';
import { ProductDetailSkeleton } from '../../../components/ui/BrandStateViews';

export default function ProductDetailLoading() {
  return (
    <StorefrontShell>
      <ProductDetailSkeleton />
    </StorefrontShell>
  );
}
