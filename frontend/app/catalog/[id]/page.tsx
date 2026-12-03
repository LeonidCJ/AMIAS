import type { Metadata } from 'next';
import React from 'react';
import { ProductDetailClient } from '../../../features/catalog-detail/components/ProductDetailClient';
import {
  fetchServerProductById,
  fetchServerProducts,
} from '../../../lib/api/server-catalog';
import type { ProductDto } from '../../../lib/types/domain.types';

export const dynamic = 'force-dynamic';

interface ProductPageProps {
  params: { id: string };
  searchParams?: { color?: string };
}

function selectRelatedProducts(current: ProductDto | null, all: ProductDto[] | null): ProductDto[] {
  if (!current || !all || all.length <= 1) return [];
  const others = all.filter((p) => p.id !== current.id);
  const scored = others.map((p) => {
    let score = 0;
    if (current.concertEventId && p.concertEventId === current.concertEventId) score += 3;
    if (current.cut?.id && p.cut?.id === current.cut.id) score += 1;
    return { p, score };
  });
  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, 4).map((x) => x.p);
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const product = await fetchServerProductById(params.id);
  if (!product) {
    return {
      title: 'Ficha de Prenda',
      description: 'Detalle de confección, silueta y disponibilidad en AMIAS Textile Studio.',
    };
  }

  const description =
    product.description?.trim() ||
    `${product.name}${product.concertEvent?.name ? ` · ${product.concertEvent.name}` : ''} en algodón peruano 24/1 de AMIAS Textile Studio.`;

  return {
    title: product.name,
    description,
    openGraph: {
      title: `${product.name} | AMIAS Textile Studio`,
      description,
      ...(product.imageUrl ? { images: [{ url: product.imageUrl, alt: product.name }] } : {}),
    },
  };
}

export default async function ProductDetailPage({ params, searchParams }: ProductPageProps) {
  const [initialProduct, allProducts] = await Promise.all([
    fetchServerProductById(params.id),
    fetchServerProducts(),
  ]);
  const relatedProducts = selectRelatedProducts(initialProduct, allProducts);

  return (
    <ProductDetailClient
      productId={params.id}
      initialProduct={initialProduct}
      initialColorId={searchParams?.color}
      relatedProducts={relatedProducts}
    />
  );
}
