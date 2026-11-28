'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, ArrowRight, Minus, Plus, ShoppingBag, Sparkles } from 'lucide-react';
import { Header } from '../../../components/layout/Header';
import { formatCurrencyPEN } from '../../../lib/utils/format-currency';
import { getDiscountPercent, getEffectiveProductPrice } from '../../../lib/utils/pricing';
import { catalogApi } from '../../../lib/api';
import { useCart } from '../../../features/cart/context/CartContext';
import { GarmentVectorPreview } from '../../../features/catalog-detail/components/GarmentVectorPreview';
import { BrandFullScreenLoader, ConnectionFallbackCard } from '../../../components/ui/BrandStateViews';

interface ProductDetail {
  id: string;
  name: string;
  description?: string | null;
  basePrice: number;
  discountPercent?: number; promotionalPrice?: number | null;
  imageUrl?: string | null;
  concertEvent?: { id: string; name: string; venue: string };
  cut?: { id: string; name: string; grammageGsm: number };
  color?: { id: string; name: string; hexCode: string } | null;
  sizes?: { sizeId: string; label?: string }[];
}

const FALLBACK_PREVIEW_COLOR = { name: 'Edición Oficial', hex: '#121212' };

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { addItem } = useCart();
  const productId = params?.id as string;

  const [product, setProduct] = useState<ProductDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [imgBroken, setImgBroken] = useState(false);

  const [selectedSize, setSelectedSize] = useState<string>('L');
  const [quantity, setQuantity] = useState<number>(1);

  const loadProduct = useCallback(async () => {
    try {
      setError(null);
      setLoading(true);
      setImgBroken(false);
      const found = await catalogApi.getProductById(productId);
      setProduct(found);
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

  const buildSelectedCartItem = () => {
    if (!product) return null;
    const sizeObj = product.sizes?.find((s) => s.label === selectedSize);
    const sizeId = sizeObj?.sizeId || 'size-l';
    const effectivePrice = getEffectiveProductPrice(product.basePrice, product.discountPercent, product.promotionalPrice);
    return {
      productId: product.id,
      productName: product.name,
      sizeId,
      sizeLabel: selectedSize,
      quantity,
      unitPrice: effectivePrice,
      imageUrl: product.imageUrl,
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
    });

    router.push(`/checkout?${query.toString()}`);
  };

  const availableSizes =
    product?.sizes && product.sizes.length > 0
      ? product.sizes.map((s) => s.label || 'L')
      : ['S', 'M', 'L', 'XL'];

  const discountPct = product ? getDiscountPercent(product.discountPercent) : 0;
  const effectivePrice = product
    ? getEffectiveProductPrice(product.basePrice, product.discountPercent, product.promotionalPrice)
    : 0;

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
          <div className="bg-[#111111] text-white p-6 sm:p-10 lg:p-12 border border-[#262626] rounded-3xl shadow-xl">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              <div className="lg:col-span-6">
                {product.imageUrl && !imgBroken ? (
                  <div className="w-full aspect-[4/5] max-h-[520px] rounded-2xl overflow-hidden bg-[#1a1a1a] border border-white/10">
                    <img
                      src={product.imageUrl}
                      alt={product.name}
                      onError={() => setImgBroken(true)}
                      className="w-full h-full object-cover object-top"
                    />
                  </div>
                ) : (
                  <GarmentVectorPreview selectedColor={FALLBACK_PREVIEW_COLOR} />
                )}
              </div>

              <div className="lg:col-span-6 space-y-6">
                <div className="space-y-2">
                  <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#E6C987] block">
                    {product.concertEvent?.name || 'Colección Estudio'}
                  </span>
                  <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-white">
                    {product.name}
                  </h1>
                  {product.description && (
                    <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed pt-1">
                      {product.description}
                    </p>
                  )}

                  <div className="pt-2 flex flex-wrap items-center gap-2.5">
                    <span className="inline-block bg-white/5 border border-[#C9A45C] text-[#E6C987] text-sm font-bold px-4 py-1.5 rounded-full font-mono tabular-nums">
                      {formatCurrencyPEN(effectivePrice)}
                    </span>
                    {discountPct > 0 && (
                      <>
                        <span className="text-xs font-mono line-through text-neutral-500">
                          {formatCurrencyPEN(product.basePrice)}
                        </span>
                        <span className="text-[10px] font-mono font-bold uppercase bg-[#E6C987] text-[#121212] px-2.5 py-1 rounded-full">
                          -{discountPct}% OFF
                        </span>
                      </>
                    )}
                  </div>
                </div>

                <hr className="border-white/10" />

                <div className="flex flex-wrap gap-6 text-xs">
                  <div className="space-y-1">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400 block">
                      Silueta y Gramaje
                    </span>
                    <p className="text-neutral-200 font-medium">
                      {product.cut?.name || 'Jersey Algodón'} ({product.cut?.grammageGsm || 240}g)
                    </p>
                  </div>

                  {product.color && (
                    <div className="space-y-1">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400 block">
                        Color Oficial
                      </span>
                      <p className="text-neutral-200 font-medium inline-flex items-center gap-2">
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-white/30 shrink-0"
                          style={{ backgroundColor: product.color.hexCode }}
                        />
                        <span>{product.color.name}</span>
                      </p>
                    </div>
                  )}
                </div>

                <div className="space-y-2.5">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400 block">
                    Talla
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    {availableSizes.map((sLabel) => {
                      const active = selectedSize === sLabel;
                      return (
                        <button
                          key={sLabel}
                          type="button"
                          onClick={() => setSelectedSize(sLabel)}
                          className={`h-10 min-w-[48px] px-4 rounded-full text-xs font-semibold transition border cursor-pointer ${
                            active
                              ? 'bg-[#E6C987] border-[#E6C987] text-[#121212] font-bold'
                              : 'border-white/15 bg-white/5 text-neutral-300 hover:text-white hover:border-white/30'
                          }`}
                        >
                          {sLabel}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-2.5">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400 block">
                    Cantidad
                  </span>
                  <div className="inline-flex items-center border border-white/15 bg-white/5 rounded-full h-10 px-1.5">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      aria-label="Disminuir cantidad"
                      className="w-8 h-8 flex items-center justify-center text-neutral-300 hover:text-white cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="px-4 text-xs font-mono font-bold tabular-nums text-white">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.min(50, q + 1))}
                      aria-label="Aumentar cantidad"
                      className="w-8 h-8 flex items-center justify-center text-neutral-300 hover:text-white cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <button
                    type="button"
                    onClick={handleAddToCart}
                    className="w-full h-12 rounded-full bg-[#E6C987] hover:bg-white text-[#121212] font-bold text-xs uppercase tracking-wider inline-flex items-center justify-center gap-2 transition cursor-pointer"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    <span>Agregar al Carrito</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleProceedToCheckout}
                    className="w-full h-12 rounded-full border border-white/25 hover:border-[#E6C987] bg-white/5 hover:bg-white/10 text-white font-bold text-xs uppercase tracking-wider inline-flex items-center justify-center gap-2 transition cursor-pointer"
                  >
                    <span>Comprar Ahora</span>
                    <ArrowRight className="w-4 h-4 text-[#E6C987]" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      <footer className="border-t border-[#e8e8e8] bg-[#fbfbfb] py-6 text-center text-[11px] text-neutral-400">
        © 2026 AMIAS Textile Studio. Todos los derechos reservados. Lima, Perú.
      </footer>
    </div>
  );
}
