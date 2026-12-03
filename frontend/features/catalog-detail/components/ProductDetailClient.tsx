'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Check, Share2 } from 'lucide-react';
import { StorefrontShell } from '../../../components/layout/StorefrontShell';
import { getEffectiveProductPrice } from '../../../lib/utils/pricing';
import { getErrorMessage } from '../../../lib/utils/error-message';
import { sortSizeRecords } from '../../../lib/utils/size-order';
import { catalogApi } from '../../../lib/api';
import type { ProductDto } from '../../../lib/types/domain.types';
import { useCart } from '../../cart/context/CartContext';
import { SizeGuideDrawer } from '../../../components/ui/SizeGuideDrawer';
import { GarmentDetailPanel } from './GarmentDetailPanel';
import { LightboxSlide, ProductImageLightbox } from './ProductImageLightbox';
import { RelatedProductsSection } from './RelatedProductsSection';
import { BrandFullScreenLoader, ConnectionFallbackCard } from '../../../components/ui/BrandStateViews';

interface ProductDetailClientProps {
  productId: string;
  initialProduct: ProductDto | null;
  initialColorId?: string;
  relatedProducts?: ProductDto[];
}

function resolveInitialColorId(product: ProductDto | null, requestedColorId?: string): string {
  if (!product) return '';
  if (requestedColorId) {
    const matchVariant = product.colorVariants?.find((v) => v.colorId === requestedColorId);
    if (matchVariant) return matchVariant.colorId;
    if (product.color?.id === requestedColorId) return product.color.id;
  }
  return product.colorVariants?.[0]?.colorId || product.color?.id || '';
}

function resolveInitialSize(product: ProductDto | null): string {
  if (!product?.sizes || product.sizes.length === 0) return 'L';
  const sorted = sortSizeRecords(product.sizes);
  return sorted[0]?.label || 'L';
}

export const ProductDetailClient: React.FC<ProductDetailClientProps> = ({
  productId,
  initialProduct,
  initialColorId,
  relatedProducts = [],
}) => {
  const router = useRouter();
  const { addItem } = useCart();

  const [product, setProduct] = useState<ProductDto | null>(initialProduct);
  const [loading, setLoading] = useState(initialProduct === null);
  const [error, setError] = useState<string | null>(null);
  const [selectedCutId, setSelectedCutId] = useState<string>(
    initialProduct?.cuts?.[0]?.id || initialProduct?.cut?.id || '',
  );
  const [selectedColorId, setSelectedColorId] = useState<string>(() =>
    resolveInitialColorId(initialProduct, initialColorId),
  );
  const [selectedSize, setSelectedSize] = useState<string>(() =>
    resolveInitialSize(initialProduct),
  );
  const [quantity, setQuantity] = useState<number>(1);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);

  const loadProduct = useCallback(async () => {
    try {
      setError(null);
      setLoading(true);
      const found = await catalogApi.getProductById(productId);
      setProduct(found);
      setSelectedCutId(found.cuts?.[0]?.id || found.cut?.id || '');
      setSelectedColorId(resolveInitialColorId(found, initialColorId));
      setSelectedSize(resolveInitialSize(found));
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'No se pudo cargar la ficha de la prenda.'));
    } finally {
      setLoading(false);
    }
  }, [initialColorId, productId]);

  useEffect(() => {
    if (initialProduct !== null) return;
    loadProduct();
  }, [initialProduct, loadProduct]);

  useEffect(() => {
    if (typeof window === 'undefined' || !selectedColorId) return;
    const url = new URL(window.location.href);
    url.searchParams.set('color', selectedColorId);
    window.history.replaceState(null, '', `${url.pathname}${url.search}`);
  }, [selectedColorId]);

  const cutsList = product?.cuts?.length ? product.cuts : product?.cut ? [product.cut] : [];
  const activeCut = cutsList.find((c) => c.id === selectedCutId) || cutsList[0] || product?.cut;
  const variantsList = product?.colorVariants?.length
    ? product.colorVariants
    : product?.color
      ? [{ colorId: product.color.id, imageUrl: product.imageUrl, color: product.color }]
      : [];
  const activeVariant = variantsList.find((v) => v.colorId === selectedColorId) || variantsList[0];

  const lightboxSlides: LightboxSlide[] = variantsList
    .map((v) => ({
      colorId: v.colorId,
      imageUrl: v.imageUrl || product?.imageUrl || '',
      label: v.color?.name || 'Edición Oficial',
    }))
    .filter((s) => Boolean(s.imageUrl));

  if (lightboxSlides.length === 0 && product?.imageUrl) {
    lightboxSlides.push({
      colorId: activeVariant?.colorId || 'default',
      imageUrl: product.imageUrl,
      label: activeVariant?.color?.name || 'Edición Oficial',
    });
  }

  const handleShare = async () => {
    if (typeof window === 'undefined' || !product) return;
    const shareUrl = window.location.href;
    const shareTitle = `${product.name} | AMIAS Textile Studio`;
    try {
      if (navigator.share) {
        await navigator.share({ title: shareTitle, url: shareUrl });
        return;
      }
      await navigator.clipboard.writeText(shareUrl);
      setCopiedShare(true);
      window.setTimeout(() => setCopiedShare(false), 2200);
    } catch {
      // Usuario canceló diálogo nativo o portapapeles no disponible
    }
  };

  const buildSelectedCartItem = () => {
    if (!product) return null;
    const sizeObj = product.sizes?.find((s) => s.label === selectedSize);
    const sizeId = sizeObj?.sizeId || 'size-l';
    const effectivePrice = getEffectiveProductPrice(
      product.basePrice,
      product.discountPercent,
      product.promotionalPrice,
    );
    return {
      productId: product.id,
      productName: product.name,
      cutId: activeCut?.id,
      cutName: activeCut?.name,
      grammageGsm: activeCut?.grammageGsm,
      colorId: activeVariant?.colorId || product.color?.id,
      colorName: activeVariant?.color?.name || product.color?.name,
      sizeId,
      sizeLabel: selectedSize,
      quantity,
      unitPrice: effectivePrice,
      imageUrl: activeVariant?.imageUrl || product.imageUrl,
      concertName: product.concertEvent?.name,
    };
  };

  const handleAddToCart = () => {
    const item = buildSelectedCartItem();
    if (!item) return;
    addItem(item, true);
  };

  const handleProceedToCheckout = () => {
    const item = buildSelectedCartItem();
    if (!item) return;

    const query = new URLSearchParams({
      productId: item.productId,
      productName: item.productName,
      sizeId: item.sizeId,
      sizeLabel: item.sizeLabel,
      qty: String(item.quantity),
      price: String(item.unitPrice),
      ...(item.cutId ? { cutId: item.cutId } : {}),
      ...(item.cutName ? { cutName: item.cutName } : {}),
      ...(item.colorId ? { colorId: item.colorId } : {}),
      ...(item.colorName ? { colorName: item.colorName } : {}),
    });

    router.push(`/checkout?${query.toString()}`);
  };

  const handleSelectRelated = (id: string, colorId?: string) => {
    router.push(colorId ? `/catalog/${id}?color=${encodeURIComponent(colorId)}` : `/catalog/${id}`);
  };

  return (
    <StorefrontShell
      announcementText="Confección oficial AMIAS · Algodón reactivo 24/1"
      mainClassName="max-w-6xl mx-auto px-4 sm:px-6 lg:px-10 py-6 sm:py-10 space-y-6 sm:space-y-8 flex-1 w-full"
      footerPadding="compact"
      overlays={
        <>
          <SizeGuideDrawer
            open={sizeGuideOpen}
            initialCutName={activeCut?.name || product?.cut?.name}
            onClose={() => setSizeGuideOpen(false)}
          />
          {product && (
            <ProductImageLightbox
              open={lightboxOpen}
              productName={product.name}
              slides={lightboxSlides}
              activeColorId={activeVariant?.colorId || selectedColorId}
              onSelectColorId={setSelectedColorId}
              onClose={() => setLightboxOpen(false)}
            />
          )}
        </>
      }
    >
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => router.push('/catalog')}
          className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-neutral-500 hover:text-[#121212] transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Volver al Catálogo</span>
        </button>

        {product && (
          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-1.5 h-8 px-3.5 rounded-full border border-[#e5e5e5] bg-white hover:border-[#121212] text-[11px] font-semibold text-neutral-700 hover:text-[#121212] transition cursor-pointer"
          >
            {copiedShare ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                <span className="text-emerald-700">Enlace copiado</span>
              </>
            ) : (
              <>
                <Share2 className="w-3.5 h-3.5 text-[#9A7634]" />
                <span>Compartir</span>
              </>
            )}
          </button>
        )}
      </div>

      {loading && <BrandFullScreenLoader compact label="Cargando ficha de la prenda..." />}

      {error && !loading && (
        <ConnectionFallbackCard
          title="No pudimos cargar esta prenda"
          description={error}
          onRetry={loadProduct}
          homeHref="/catalog"
        />
      )}

      {!loading && product && (
        <>
          <GarmentDetailPanel
            product={product}
            selectedCutId={selectedCutId}
            selectedColorId={selectedColorId}
            selectedSize={selectedSize}
            quantity={quantity}
            onSelectCutId={setSelectedCutId}
            onSelectColorId={setSelectedColorId}
            onSelectSize={setSelectedSize}
            onChangeQuantity={setQuantity}
            onOpenSizeGuide={() => setSizeGuideOpen(true)}
            onOpenLightbox={lightboxSlides.length > 0 ? () => setLightboxOpen(true) : undefined}
            onAddToCart={handleAddToCart}
            onProceedToCheckout={handleProceedToCheckout}
          />

          <RelatedProductsSection
            products={relatedProducts}
            onSelectProduct={handleSelectRelated}
          />
        </>
      )}
    </StorefrontShell>
  );
};
