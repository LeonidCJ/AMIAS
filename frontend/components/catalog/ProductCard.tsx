import React, { useState } from 'react';
import { formatCurrencyPEN } from '../../lib/utils/format-currency';
import { getDiscountPercent, getEffectiveProductPrice } from '../../lib/utils/pricing';
import { Sparkles, Tag, Scissors, Images } from 'lucide-react';
import { BrandImage } from '../ui/BrandImage';
import { ChristmasCardCornerHolly } from '../holiday/ChristmasDecor';
import { sortSizeRecords } from '../../lib/utils/size-order';
import { countTotalUniqueProductPhotos } from '../../lib/utils/product-gallery';

export interface ProductCardProps {
  product: {
    id: string;
    name: string;
    description?: string | null;
    basePrice: number;
    discountPercent?: number;
    promotionalPrice?: number | null;
    imageUrl?: string | null;
    galleryImages?: string[];
    concertEvent?: { id: string; name: string; eventType?: 'CONCERT' | 'SPECIAL_EVENT'; venue?: string | null } | null;
    cut?: { id: string; name: string; grammageGsm: number };
    cuts?: { id: string; name: string; grammageGsm: number }[];
    color?: { id: string; name: string; hexCode: string } | null;
    colorVariants?: { id?: string; colorId: string; imageUrl?: string | null; galleryImages?: string[]; color?: { id: string; name: string; hexCode: string } }[];
    sizes?: { sizeId: string; label?: string }[];
  };
  onSelect?: (id: string, colorId?: string) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, onSelect }) => {
  const [imgBroken, setImgBroken] = useState(false);
  const [activeVariantIdx, setActiveVariantIdx] = useState(0);

  const discountPct = getDiscountPercent(product.discountPercent);
  const effectivePrice = getEffectiveProductPrice(product.basePrice, discountPct, product.promotionalPrice);

  const cutsList = product.cuts && product.cuts.length > 0 ? product.cuts : product.cut ? [product.cut] : [];
  const cutsLabel = cutsList
    .map((c) => c.name.replace(/^Jersey Algodón (20|24)\/1\s*/i, ''))
    .join(' · ');

  const variantsList =
    product.colorVariants && product.colorVariants.length > 0
      ? product.colorVariants
      : product.color
        ? [{ colorId: product.color.id, imageUrl: product.imageUrl, color: product.color }]
        : [];
  const activeVariant = variantsList[activeVariantIdx] || variantsList[0];
  const activeImage =
    activeVariant?.galleryImages?.[0] ||
    activeVariant?.imageUrl ||
    product.galleryImages?.[0] ||
    product.imageUrl;
  const totalPhotos = countTotalUniqueProductPhotos(product);

  const sortedSizes = sortSizeRecords(product.sizes || []);

  return (
    <div
      onClick={() => onSelect && onSelect(product.id, activeVariant?.colorId)}
      className="catalog-item relative group cursor-pointer font-sans bg-white p-2.5 rounded-2xl border border-[#e8e8e8] hover:border-[#C9A45C] shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300"
    >
      <ChristmasCardCornerHolly />
      <div className="relative bg-[#f7f7f7] aspect-[4/5] border border-[#f0f0f0] rounded-xl flex items-center justify-center overflow-hidden transition group-hover:border-[#C9A45C]/40">
        <div className="absolute top-2.5 inset-x-2.5 z-10 flex items-start justify-between gap-2 pointer-events-none">
          <span className="min-w-0 bg-[#121212]/90 backdrop-blur-sm border border-[#C9A45C]/40 text-white text-[9px] uppercase tracking-[0.12em] font-semibold px-2.5 py-1 rounded-lg inline-flex items-center gap-1.5 shadow-sm">
            <Sparkles className="w-2.5 h-2.5 text-[#E6C987] shrink-0" />
            <span className="truncate">{product.concertEvent?.name || 'Colección Estudio'}</span>
          </span>

          {discountPct > 0 && (
            <span className="shrink-0 bg-[#121212] border border-[#C9A45C] text-[#E6C987] text-[10px] font-mono font-extrabold px-2 py-1 rounded-lg shadow-sm">
              -{discountPct}%
            </span>
          )}
        </div>

        {activeImage && !imgBroken ? (
          <>
            <BrandImage
              src={activeImage}
              alt=""
              fill
              sizes="64px"
              aria-hidden="true"
              className="object-cover scale-110 blur-xl opacity-25 pointer-events-none select-none"
            />
            <BrandImage
              src={activeImage}
              alt={product.name}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
              onError={() => setImgBroken(true)}
              className="object-contain transition transform group-hover:scale-[1.03] rounded-xl"
            />
          </>
        ) : (
          <div className="w-28 h-36 bg-[#121212] text-white rounded-xl flex flex-col items-center justify-center p-3 text-center transition transform group-hover:scale-105 shadow-md">
            <span className="text-[9px] tracking-widest font-mono text-neutral-400 uppercase flex items-center gap-1">
              <Scissors className="w-2.5 h-2.5" />
              {cutsLabel || '24/1 BOXY'}
            </span>
            <span className="text-xs font-bold mt-1 uppercase line-clamp-2">{product.name}</span>
          </div>
        )}

        {totalPhotos > 1 && (
          <span className="absolute bottom-2.5 right-2.5 z-10 bg-[#121212]/80 backdrop-blur-sm border border-white/15 text-white text-[9px] font-mono font-bold px-2 py-0.5 rounded-full inline-flex items-center gap-1 pointer-events-none">
            <Images className="w-2.5 h-2.5 text-[#E6C987]" />
            <span>{totalPhotos}</span>
          </span>
        )}
      </div>

      <div className="pt-3 px-1 space-y-1">
        <h3 className="text-xs font-bold uppercase tracking-wider text-[#121212] group-hover:underline">
          {product.name}
        </h3>

        <p className="text-[11px] text-neutral-500 flex items-center gap-1">
          <Tag className="w-3 h-3 text-neutral-400 shrink-0" />
          <span className="truncate">{cutsLabel || 'Algodón Reactivo'}</span>
        </p>

        {variantsList.length > 0 && (
          <div className="flex items-center justify-between gap-2 pt-0.5 min-h-[20px]">
            <div className="flex items-center gap-1.5 shrink-0">
              {variantsList.slice(0, 4).map((v, idx) => (
                <button
                  key={v.colorId || idx}
                  type="button"
                  title={v.color?.name || 'Color'}
                  onClick={(e) => {
                    e.stopPropagation();
                    setImgBroken(false);
                    setActiveVariantIdx(idx);
                  }}
                  className={`w-4 h-4 rounded-full border transition cursor-pointer shrink-0 ${
                    idx === activeVariantIdx
                      ? 'border-[#121212] ring-2 ring-[#C9A45C]/80 ring-offset-1 scale-105'
                      : 'border-neutral-300 hover:scale-110'
                  }`}
                  style={{ backgroundColor: v.color?.hexCode || '#121212' }}
                  aria-label={`Ver color ${v.color?.name || idx + 1}`}
                />
              ))}
              {variantsList.length > 4 && (
                <span className="text-[10px] font-mono font-bold text-neutral-500 bg-neutral-100 border border-neutral-200 px-1.5 py-0.5 rounded-full leading-none">
                  +{variantsList.length - 4}
                </span>
              )}
            </div>
            <span className="text-[11px] font-medium text-neutral-600 truncate text-right">
              {activeVariant?.color?.name || `${variantsList.length} colores`}
            </span>
          </div>
        )}

        {sortedSizes.length > 0 && (
          <div className="flex flex-wrap gap-1 pt-1">
            {sortedSizes.map((s, idx) => (
              <span
                key={s.sizeId || idx}
                className="text-[9px] font-mono border border-neutral-200 bg-neutral-50 px-2 py-0.5 rounded-md text-neutral-700 font-semibold"
              >
                {s.label || 'Talla'}
              </span>
            ))}
          </div>
        )}

        <div className="pt-1 flex items-center gap-2 font-mono">
          {discountPct > 0 ? (
            <>
              <span className="text-[11px] line-through text-neutral-400">{formatCurrencyPEN(product.basePrice)}</span>
              <span className="text-xs font-extrabold text-[#121212]">{formatCurrencyPEN(effectivePrice)}</span>
            </>
          ) : (
            <span className="text-xs font-extrabold text-[#121212]">{formatCurrencyPEN(product.basePrice)}</span>
          )}
        </div>
      </div>
    </div>
  );
};
