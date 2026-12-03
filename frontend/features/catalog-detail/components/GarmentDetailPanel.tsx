import React, { useEffect, useState } from 'react';
import { ArrowRight, Minus, Plus, Ruler, ShoppingBag, ZoomIn } from 'lucide-react';
import { formatCurrencyPEN } from '../../../lib/utils/format-currency';
import { getDiscountPercent, getEffectiveProductPrice } from '../../../lib/utils/pricing';
import { sortSizeLabels } from '../../../lib/utils/size-order';
import { GarmentVectorPreview } from './GarmentVectorPreview';
import { BrandImage } from '../../../components/ui/BrandImage';
import {
  ChristmasCardCornerHolly,
  ChristmasSnowOverlay,
} from '../../../components/holiday/ChristmasDecor';
import type {
  ProductColorVariantDto as ProductColorVariantOption,
  TextileCutDto as ProductCutOption,
  ProductDto as ProductDetail,
} from '../../../lib/types/domain.types';

export type { ProductColorVariantOption, ProductCutOption, ProductDetail };

interface GarmentDetailPanelProps {
  product: ProductDetail;
  selectedCutId: string;
  selectedColorId: string;
  selectedSize: string;
  quantity: number;
  onSelectCutId: (cutId: string) => void;
  onSelectColorId: (colorId: string) => void;
  onSelectSize: (size: string) => void;
  onChangeQuantity: (qty: number) => void;
  onOpenSizeGuide: () => void;
  onOpenLightbox?: () => void;
  onAddToCart: () => void;
  onProceedToCheckout: () => void;
}

export const GarmentDetailPanel: React.FC<GarmentDetailPanelProps> = ({
  product,
  selectedCutId,
  selectedColorId,
  selectedSize,
  quantity,
  onSelectCutId,
  onSelectColorId,
  onSelectSize,
  onChangeQuantity,
  onOpenSizeGuide,
  onOpenLightbox,
  onAddToCart,
  onProceedToCheckout,
}) => {
  const [imgBroken, setImgBroken] = useState(false);

  const cutsList = product.cuts && product.cuts.length > 0 ? product.cuts : product.cut ? [product.cut] : [];
  const variantsList: ProductColorVariantOption[] =
    product.colorVariants && product.colorVariants.length > 0
      ? product.colorVariants
      : product.color
        ? [{ colorId: product.color.id, imageUrl: product.imageUrl, color: product.color }]
        : [];

  const activeVariant = variantsList.find((v) => v.colorId === selectedColorId) || variantsList[0];
  const displayImage = activeVariant?.imageUrl || product.imageUrl || null;
  const variantThumbs = variantsList.filter((v) => Boolean(v.imageUrl));

  useEffect(() => {
    setImgBroken(false);
  }, [displayImage]);

  const availableSizes =
    product.sizes && product.sizes.length > 0
      ? sortSizeLabels(product.sizes.map((s) => s.label || 'L'))
      : ['S', 'M', 'L', 'XL'];

  const discountPct = getDiscountPercent(product.discountPercent);
  const effectivePrice = getEffectiveProductPrice(product.basePrice, product.discountPercent, product.promotionalPrice);

  return (
    <div className="relative overflow-hidden bg-[#111111] text-white p-4 sm:p-10 lg:p-12 border border-[#262626] rounded-2xl sm:rounded-3xl shadow-xl">
      <ChristmasSnowOverlay density="light" />
      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        <div className="lg:col-span-6 space-y-3">
          {displayImage && !imgBroken ? (
            <div className="relative group">
              <ChristmasCardCornerHolly />
              <button
                type="button"
                onClick={onOpenLightbox}
                aria-label="Ampliar fotografía de la prenda"
                className="relative block w-full aspect-[4/5] max-h-[520px] rounded-2xl overflow-hidden bg-[#1a1a1a] border border-white/10 group-hover:border-[#E6C987]/50 transition cursor-zoom-in text-left"
              >
                <BrandImage
                  src={displayImage}
                  alt={`${product.name}${activeVariant?.color?.name ? ` · ${activeVariant.color.name}` : ''}`}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  onError={() => setImgBroken(true)}
                  className="object-cover object-top transition duration-300 group-hover:scale-[1.03]"
                />
                {onOpenLightbox && (
                  <span className="absolute bottom-3 right-3 z-10 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/70 backdrop-blur-sm border border-white/15 text-[10px] font-semibold uppercase tracking-wider text-white/90 group-hover:bg-[#E6C987] group-hover:text-[#121212] transition">
                    <ZoomIn className="w-3.5 h-3.5" />
                    <span>Ampliar</span>
                  </span>
                )}
              </button>
            </div>
          ) : (
            <GarmentVectorPreview
              selectedColor={{
                name: activeVariant?.color?.name || 'Edición Oficial',
                hex: activeVariant?.color?.hexCode || '#121212',
              }}
            />
          )}

          {variantThumbs.length > 1 && (
            <div className="flex flex-wrap gap-2.5 pt-1">
              {variantThumbs.map((v) => {
                const isSelected = v.colorId === (activeVariant?.colorId || selectedColorId);
                return (
                  <button
                    key={v.colorId}
                    type="button"
                    onClick={() => onSelectColorId(v.colorId)}
                    className={`relative w-14 h-16 rounded-xl overflow-hidden border transition cursor-pointer ${
                      isSelected ? 'border-[#E6C987] ring-1 ring-[#E6C987]' : 'border-white/15 opacity-70 hover:opacity-100'
                    }`}
                    title={v.color?.name || 'Variante'}
                  >
                    <BrandImage
                      src={v.imageUrl!}
                      alt={v.color?.name || product.name}
                      fill
                      sizes="64px"
                      className="object-cover"
                    />
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="lg:col-span-6 space-y-6">
          <div className="space-y-2">
            <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#E6C987] block">
              {product.concertEvent?.name || 'Colección Estudio'}
            </span>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-white">{product.name}</h1>
            {product.description && (
              <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed pt-1">{product.description}</p>
            )}

            <div className="pt-2 flex flex-wrap items-center gap-2.5">
              <span className="inline-block bg-white/5 border border-[#C9A45C] text-[#E6C987] text-sm font-bold px-4 py-1.5 rounded-full font-mono tabular-nums">
                {formatCurrencyPEN(effectivePrice)}
              </span>
              {discountPct > 0 && (
                <>
                  <span className="text-xs font-mono line-through text-neutral-500">{formatCurrencyPEN(product.basePrice)}</span>
                  <span className="text-[10px] font-mono font-bold uppercase bg-[#E6C987] text-[#121212] px-2.5 py-1 rounded-full">
                    -{discountPct}% OFF
                  </span>
                </>
              )}
            </div>
          </div>

          <hr className="border-white/10" />

          {cutsList.length > 0 && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
                  Corte / Silueta Textil
                </span>
                <button
                  type="button"
                  onClick={onOpenSizeGuide}
                  className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#E6C987] hover:text-white underline underline-offset-4 cursor-pointer transition"
                >
                  <Ruler className="w-3.5 h-3.5" />
                  <span>Ver guía de tallas</span>
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {cutsList.map((cut) => {
                  const active = (selectedCutId || cutsList[0]?.id) === cut.id;
                  const shortCut = cut.name.replace(/^Jersey Algodón (20|24)\/1\s*/i, '');
                  return (
                    <button
                      key={cut.id}
                      type="button"
                      onClick={() => onSelectCutId(cut.id)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                        active
                          ? 'bg-[#E6C987] border-[#E6C987] text-[#121212] font-bold'
                          : 'border-white/15 bg-white/5 text-neutral-300 hover:text-white hover:border-white/35'
                      }`}
                    >
                      {shortCut} · {cut.grammageGsm}g
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {variantsList.length > 0 && (
            <div className="space-y-2.5">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400 block">
                Color: <strong className="text-white">{activeVariant?.color?.name || 'Oficial'}</strong>
              </span>
              <div className="flex flex-wrap gap-2">
                {variantsList.map((variant) => {
                  const active = variant.colorId === (activeVariant?.colorId || selectedColorId);
                  return (
                    <button
                      key={variant.colorId}
                      type="button"
                      onClick={() => onSelectColorId(variant.colorId)}
                      className={`h-9 px-3.5 rounded-full text-xs border inline-flex items-center gap-2 transition cursor-pointer ${
                        active
                          ? 'border-[#E6C987] bg-white/15 text-white font-bold'
                          : 'border-white/15 bg-white/5 text-neutral-300 hover:border-white/35'
                      }`}
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-white/40 shrink-0"
                        style={{ backgroundColor: variant.color?.hexCode || '#121212' }}
                      />
                      <span>{variant.color?.name || 'Color'}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="space-y-2.5">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400 block">Talla</span>
            <div className="flex flex-wrap items-center gap-2">
              {availableSizes.map((sLabel) => {
                const active = selectedSize === sLabel;
                return (
                  <button
                    key={sLabel}
                    type="button"
                    onClick={() => onSelectSize(sLabel)}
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
            <span className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400 block">Cantidad</span>
            <div className="inline-flex items-center border border-white/15 bg-white/5 rounded-full h-10 px-1.5">
              <button type="button" onClick={() => onChangeQuantity(Math.max(1, quantity - 1))} aria-label="Disminuir cantidad" className="w-8 h-8 flex items-center justify-center text-neutral-300 hover:text-white cursor-pointer">
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="px-4 text-xs font-mono font-bold tabular-nums text-white">{quantity}</span>
              <button type="button" onClick={() => onChangeQuantity(Math.min(50, quantity + 1))} aria-label="Aumentar cantidad" className="w-8 h-8 flex items-center justify-center text-neutral-300 hover:text-white cursor-pointer">
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <button type="button" onClick={onAddToCart} className="w-full h-12 rounded-full bg-[#E6C987] hover:bg-white text-[#121212] font-bold text-xs uppercase tracking-wider inline-flex items-center justify-center gap-2 transition cursor-pointer">
              <ShoppingBag className="w-4 h-4" />
              <span>Agregar al Carrito</span>
            </button>
            <button type="button" onClick={onProceedToCheckout} className="w-full h-12 rounded-full border border-white/25 hover:border-[#E6C987] bg-white/5 hover:bg-white/10 text-white font-bold text-xs uppercase tracking-wider inline-flex items-center justify-center gap-2 transition cursor-pointer">
              <span>Comprar Ahora</span>
              <ArrowRight className="w-4 h-4 text-[#E6C987]" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
