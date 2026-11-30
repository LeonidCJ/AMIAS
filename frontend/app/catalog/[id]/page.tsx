'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, Sparkles } from 'lucide-react';
import { Header } from '../../../components/layout/Header';
import { getEffectiveProductPrice } from '../../../lib/utils/pricing';
import { catalogApi } from '../../../lib/api';
import { useCart } from '../../../features/cart/context/CartContext';
import { SizeGuideDrawer } from '../../../components/ui/SizeGuideDrawer';
import {
  GarmentDetailPanel,
  ProductDetail,
} from '../../../features/catalog-detail/components/GarmentDetailPanel';
import { BrandFullScreenLoader, ConnectionFallbackCard } from '../../../components/ui/BrandStateViews';

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { addItem } = useCart();
  const productId = params?.id as string;

  const [product, setProduct] = useState<ProductDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedCutId, setSelectedCutId] = useState<string>('');
  const [selectedColorId, setSelectedColorId] = useState<string>('');
  const [selectedSize, setSelectedSize] = useState<string>('L');
  const [quantity, setQuantity] = useState<number>(1);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);

  const loadProduct = useCallback(async () => {
    try {
      setError(null);
      setLoading(true);
      const found: ProductDetail = await catalogApi.getProductById(productId);
      setProduct(found);
      setSelectedCutId(found.cuts?.[0]?.id || found.cut?.id || '');
      setSelectedColorId(found.colorVariants?.[0]?.colorId || found.color?.id || '');
      if (found.sizes && found.sizes.length > 0) {
        setSelectedSize(found.sizes[0].label || 'L');
      }
    } catch (err: any) {
      setError(err.message || 'No se pudo cargar la ficha de la prenda.');
    } finally {
      setLoading(false);
    }
  }, [productId]);

  useEffect(() => {
    loadProduct();
  }, [loadProduct]);

  const cutsList = product?.cuts?.length ? product.cuts : product?.cut ? [product.cut] : [];
  const activeCut = cutsList.find((c) => c.id === selectedCutId) || cutsList[0] || product?.cut;
  const variantsList = product?.colorVariants?.length
    ? product.colorVariants
    : product?.color
      ? [{ colorId: product.color.id, imageUrl: product.imageUrl, color: product.color }]
      : [];
  const activeVariant = variantsList.find((v) => v.colorId === selectedColorId) || variantsList[0];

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

  return (
    <div className="min-h-screen bg-white text-[#121212] font-sans selection:bg-neutral-900 selection:text-white flex flex-col justify-between">
      <div className="bg-[#121212] text-white border-b border-[#C9A45C]/35 text-[10px] sm:text-[11px] tracking-[0.12em] uppercase text-center py-2.5 px-4 font-semibold flex items-center justify-center gap-2">
        <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
        <span>Confección oficial AMIAS · Algodón reactivo 24/1</span>
      </div>

      <Header />

      <main className="max-w-6xl mx-auto px-6 lg:px-10 py-8 sm:py-10 space-y-6 flex-1 w-full">
        <button
          onClick={() => router.push('/catalog')}
          className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-neutral-500 hover:text-[#121212] transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Volver al Catálogo</span>
        </button>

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
            onAddToCart={handleAddToCart}
            onProceedToCheckout={handleProceedToCheckout}
          />
        )}
      </main>

      <SizeGuideDrawer
        open={sizeGuideOpen}
        initialCutName={activeCut?.name || product?.cut?.name}
        onClose={() => setSizeGuideOpen(false)}
      />

      <footer className="border-t border-[#e8e8e8] bg-[#fbfbfb] py-6 text-center text-[11px] text-neutral-400">
        © 2026 AMIAS Textile Studio. Todos los derechos reservados. Lima, Perú.
      </footer>
    </div>
  );
}
