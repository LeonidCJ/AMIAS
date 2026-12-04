'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { ProductCard } from '../../../components/catalog/ProductCard';
import type { ProductDto } from '../../../lib/types/domain.types';

interface RelatedProductsSectionProps {
  products: ProductDto[];
  onSelectProduct: (id: string, colorId?: string) => void;
}

export const RelatedProductsSection: React.FC<RelatedProductsSectionProps> = ({
  products,
  onSelectProduct,
}) => {
  if (!products.length) return null;

  return (
    <section className="pt-6 border-t border-[#eaeaea] space-y-4">
      <div className="flex flex-col items-center text-center sm:flex-row sm:items-end sm:text-left justify-between gap-2">
        <div className="space-y-1">
          <span className="text-[10px] font-mono uppercase tracking-[0.18em] text-[#9A7634] font-semibold block">
            Completa tu look
          </span>
          <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#121212]">
            También te puede interesar
          </h2>
        </div>

        <Link
          href="/catalog"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#9A7634] hover:text-[#121212] transition self-center sm:self-auto"
        >
          <span>Ver todo el catálogo</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <div className="grid grid-cols-1 min-[480px]:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        {products.map((item) => (
          <ProductCard key={item.id} product={item} onSelect={onSelectProduct} />
        ))}
      </div>
    </section>
  );
};
