'use client';

import React, { useMemo, useState } from 'react';
import { Plus, Trash2, Tag, Edit3, Image as ImageIcon, ZoomIn, Search, X } from 'lucide-react';
import { formatCurrencyPEN } from '../../lib/utils/format-currency';
import { getDiscountPercent, getEffectiveProductPrice } from '../../lib/utils/pricing';
import { ImageLightboxModal } from '../../features/catalog-admin/components/ImageLightboxModal';
import { ProductDiscountControl, DiscountUpdatePayload } from '../../features/catalog-admin/components/ProductDiscountControl';

export interface ProductItem {
  id: string;
  name: string;
  description?: string | null;
  basePrice: number;
  discountPercent?: number;
  promotionalPrice?: number | null;
  concertEventId?: string | null;
  cutId: string;
  colorId?: string | null;
  imageUrl?: string | null;
  galleryImages?: string[];
  concertEvent?: { id: string; name: string; eventType?: 'CONCERT' | 'SPECIAL_EVENT'; venue?: string | null };
  cut?: { id: string; name: string; grammageGsm: number };
  cuts?: { id: string; name: string; grammageGsm: number }[];
  color?: { id: string; name: string; hexCode: string } | null;
  colorVariants?: { id?: string; colorId: string; imageUrl?: string | null; galleryImages?: string[]; color?: { id: string; name: string; hexCode: string } }[];
  sizes?: { sizeId: string; label?: string }[];
}

export interface CatalogTabProps {
  products: ProductItem[];
  updatingDiscountId?: string | null;
  onOpenCreateModal: () => void;
  onSelectEditProduct?: (product: ProductItem, tab?: 'details' | 'photos') => void;
  onSelectDeleteProduct: (product: ProductItem) => void;
  onUpdateDiscount: (productId: string, discountInput: number | DiscountUpdatePayload) => void;
}

export const CatalogTab: React.FC<CatalogTabProps> = ({
  products,
  updatingDiscountId,
  onOpenCreateModal,
  onSelectEditProduct,
  onSelectDeleteProduct,
  onUpdateDiscount,
}) => {
  const [previewImage, setPreviewImage] = useState<{ src: string; title: string } | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [quickFilter, setQuickFilter] = useState<'all' | 'discounted' | 'permanent'>('all');

  const discountedCount = useMemo(
    () => products.filter((p) => getDiscountPercent(p.discountPercent) > 0).length,
    [products],
  );
  const permanentCount = useMemo(
    () => products.filter((p) => !p.concertEventId).length,
    [products],
  );

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      if (quickFilter === 'discounted' && getDiscountPercent(p.discountPercent) <= 0) return false;
      if (quickFilter === 'permanent' && p.concertEventId) return false;
      if (!q) return true;
      const haystack = [p.name, p.concertEvent?.name || 'Colección Permanente', p.cut?.name, p.color?.name]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [products, quickFilter, searchQuery]);

  return (
    <div className="space-y-6 font-sans">
      <div className="border border-[#e8e8e8] p-4 sm:p-6 lg:p-8 bg-white rounded-3xl space-y-6 shadow-sm min-h-[600px]">
        <div className="flex flex-col items-center text-center sm:flex-row sm:items-center sm:text-left justify-between border-b border-[#f0f0f0] pb-4 gap-4">
          <div className="space-y-0.5">
            <h2 className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-[#121212]">
              Catálogo
            </h2>
            <p className="text-[13px] text-[#666666]">
              Prendas, precios y ofertas activas.
            </p>
          </div>

          <button
            onClick={onOpenCreateModal}
            className="btn-dawn-primary w-full sm:w-auto justify-center px-5 py-2.5 text-xs font-bold uppercase tracking-wider inline-flex items-center gap-1.5 cursor-pointer active:scale-95 transition shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Agregar Nueva Prenda</span>
          </button>
        </div>

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="relative flex-1 w-full lg:max-w-md">
            <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar por prenda, gira, corte o color..."
              className="w-full h-9 pl-9 pr-8 rounded-full border border-[#e5e5e5] bg-[#fafafa] focus:bg-white focus:border-[#121212] focus:outline-none text-xs text-[#121212]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Limpiar búsqueda"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-[#121212] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
            {([
              ['all', `Todas (${products.length})`],
              ['discounted', `Con descuento (${discountedCount})`],
              ['permanent', `Permanente (${permanentCount})`],
            ] as const).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setQuickFilter(key)}
                className={`h-8 px-3 rounded-full border text-[11px] font-semibold transition cursor-pointer ${
                  quickFilter === key ? 'bg-[#121212] text-white border-[#121212]' : 'bg-white text-neutral-600 border-[#e5e5e5] hover:border-[#121212]'
                }`}
              >
                {label}
              </button>
            ))}
            <span className="text-[11px] font-mono text-neutral-400 pl-1">{filteredProducts.length} de {products.length}</span>
          </div>
        </div>
        <div className="max-h-[600px] overflow-y-auto [scrollbar-gutter:stable] -mr-2 pr-2 py-1">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredProducts.length === 0 ? (
            <div className="col-span-full py-10 text-center space-y-2.5">
              <p className="text-xs text-neutral-400">
                {products.length === 0 ? 'No hay prendas publicadas en el catálogo.' : 'No se encontraron prendas con ese filtro.'}
              </p>
              {products.length > 0 && (
                <button type="button" onClick={() => { setSearchQuery(''); setQuickFilter('all'); }} className="text-xs font-semibold text-[#9A7634] underline hover:text-[#121212] cursor-pointer">
                  Limpiar filtros
                </button>
              )}
            </div>
          ) : (
            filteredProducts.map((product) => {
              const activePct = getDiscountPercent(product.discountPercent);
              const effectivePrice = getEffectiveProductPrice(product.basePrice, activePct, product.promotionalPrice);
              const isSaving = updatingDiscountId === product.id;

              return (
                <div
                  key={product.id}
                  className="p-5 border border-[#e8e8e8] bg-[#fafafa] rounded-2xl space-y-4 hover:border-[#C9A45C] transition flex flex-col justify-between shadow-xs"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-mono uppercase font-bold text-neutral-400 flex items-center gap-1 truncate">
                        <Tag className="w-3 h-3 text-neutral-400 shrink-0" />
                        <span className="truncate">{product.concertEvent?.name || 'Colección Permanente'}</span>
                      </span>

                      <div className="flex items-center gap-1 shrink-0">
                        {onSelectEditProduct && (
                          <>
                            <button
                              type="button"
                              onClick={() => onSelectEditProduct(product, 'photos')}
                              title="Gestionar Fotos"
                              className="p-1.5 text-neutral-500 hover:text-[#9A7634] hover:bg-amber-50 rounded-lg transition cursor-pointer"
                            >
                              <ImageIcon className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onSelectEditProduct(product, 'details')}
                              title="Editar Datos de la Prenda"
                              className="p-1.5 text-neutral-500 hover:text-[#121212] hover:bg-neutral-200/70 rounded-lg transition cursor-pointer"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                          </>
                        )}
                        <button
                          type="button"
                          onClick={() => onSelectDeleteProduct(product)}
                          title="Quitar Prenda del Catálogo"
                          className="p-1.5 text-neutral-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <div className="w-12 h-14 rounded-xl border border-[#e5e5e5] bg-white overflow-hidden shrink-0 flex items-center justify-center">
                        {product.imageUrl ? (
                          <button
                            type="button"
                            onClick={() => setPreviewImage({ src: product.imageUrl!, title: product.name })}
                            title="Ampliar imagen de la prenda"
                            className="w-full h-full block relative group cursor-zoom-in"
                          >
                            <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover" />
                            <span className="absolute inset-0 bg-black/35 opacity-0 group-hover:opacity-100 transition flex items-center justify-center text-white">
                              <ZoomIn className="w-3.5 h-3.5" />
                            </span>
                          </button>
                        ) : (
                          <ImageIcon className="w-4 h-4 text-neutral-300" />
                        )}
                      </div>
                      <div className="min-w-0 space-y-1">
                        <strong className="text-sm font-bold text-[#121212] block leading-snug">{product.name}</strong>
                        <p className="text-xs font-mono text-neutral-500">
                          Cortes:{' '}
                          <strong className="text-neutral-900">
                            {(product.cuts?.length ? product.cuts : product.cut ? [product.cut] : [])
                              .map((c) => c.name.replace(/^Jersey Algodón (20|24)\/1\s*/i, ''))
                              .join(' · ') || 'Boxy Fit'}
                          </strong>
                        </p>
                      </div>
                    </div>
                    {(product.colorVariants?.length || product.color) && (
                      <div className="text-xs font-mono text-neutral-500 flex items-center gap-1.5 flex-wrap">
                        <span>Colores:</span>
                        {(product.colorVariants?.length ? product.colorVariants : product.color ? [{ colorId: product.color.id, color: product.color }] : []).map((v, i) => (
                          <span key={v.colorId || i} className="inline-flex items-center gap-1 text-neutral-800">
                            <span className="w-3 h-3 rounded-full border border-neutral-300 inline-block shrink-0" style={{ backgroundColor: v.color?.hexCode || '#121212' }} />
                            <span className="text-[11px]">{v.color?.name}</span>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="space-y-3 pt-3 border-t border-[#e8e8e8]">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 font-mono">
                        {activePct > 0 ? (
                          <>
                            <span className="text-[11px] line-through text-neutral-400">
                              {formatCurrencyPEN(product.basePrice)}
                            </span>
                            <span className="text-xs font-extrabold text-[#121212]">
                              {formatCurrencyPEN(effectivePrice)}
                            </span>
                          </>
                        ) : (
                          <span className="text-xs font-extrabold text-[#121212]">
                            {formatCurrencyPEN(product.basePrice)}
                          </span>
                        )}
                      </div>

                      {activePct > 0 ? (
                        <span className="text-[10px] font-bold uppercase bg-[#121212] text-[#E6C987] border border-[#C9A45C] px-2.5 py-0.5 rounded-full">
                          -{activePct}% Perchero
                        </span>
                      ) : (
                        <span className="text-[10px] text-emerald-700 font-bold uppercase bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                          En Tienda
                        </span>
                      )}
                    </div>

                    <ProductDiscountControl
                      productName={product.name}
                      basePrice={product.basePrice}
                      discountPercent={product.discountPercent}
                      promotionalPrice={product.promotionalPrice}
                      saving={isSaving}
                      onApply={(payload) => onUpdateDiscount(product.id, payload)}
                    />
                  </div>
                </div>
              );
            })
          )}
          </div>
        </div>
      </div>

      {previewImage && (
        <ImageLightboxModal
          src={previewImage.src}
          title={previewImage.title}
          onClose={() => setPreviewImage(null)}
        />
      )}
    </div>
  );
};
