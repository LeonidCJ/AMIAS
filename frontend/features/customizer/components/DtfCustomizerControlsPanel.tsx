'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, Minus, Plus, Ruler, ShoppingBag } from 'lucide-react';
import { formatCurrencyPEN } from '../../../lib/utils/format-currency';
import { useCart } from '../../cart/context/CartContext';
import { DtfArtworkUploader } from './DtfArtworkUploader';
import {
  CustomizerColorOption, CustomizerCutOption, CustomizerSizeOption,
  DTF_PRINT_ZONES, DtfArtworkAsset, DtfPlacementState, DtfZoneId, DtfZoneSpec,
  calculateDynamicZonePrice, getShortColorLabel, getShortCutLabel,
} from '../types/customizer.types';

export interface DtfCustomizerControlsPanelProps {
  cuts: CustomizerCutOption[];
  colors: CustomizerColorOption[];
  sizes: CustomizerSizeOption[];
  zones?: DtfZoneSpec[];
  selectedCut: CustomizerCutOption;
  selectedColor: CustomizerColorOption;
  selectedSize: CustomizerSizeOption;
  zoneId: DtfZoneId;
  placement: DtfPlacementState;
  quantity: number;
  artwork: DtfArtworkAsset | null;
  onSelectCut: (cutId: string) => void;
  onSelectColor: (colorId: string) => void;
  onSelectSize: (sizeId: string) => void;
  onSelectZone: (zoneId: DtfZoneId) => void;
  onSelectArtwork: (asset: DtfArtworkAsset | null) => void;
  onChangePlacement: (next: DtfPlacementState) => void;
  onChangeQuantity: (qty: number) => void;
  onRequestColor?: () => void;
  onOpenSizeGuide?: () => void;
}

export const DtfCustomizerControlsPanel: React.FC<DtfCustomizerControlsPanelProps> = ({
  cuts, colors, sizes, zones = Object.values(DTF_PRINT_ZONES), selectedCut, selectedColor, selectedSize, zoneId,
  placement, quantity, artwork, onSelectCut, onSelectColor, onSelectSize,
  onSelectZone, onSelectArtwork, onChangePlacement, onChangeQuantity, onRequestColor, onOpenSizeGuide,
}) => {
  const router = useRouter();
  const { addItem } = useCart();
  const [activeTab, setActiveTab] = useState<'garment' | 'design'>('garment');
  const activeZone = zones.find((z) => z.id === zoneId) || zones[0] || DTF_PRINT_ZONES.chest_a4;
  const pricing = calculateDynamicZonePrice(selectedCut.basePrice, activeZone.extraPricePen, quantity);
  const unitPrice = pricing.unitPrice;
  const totalPrice = pricing.totalPrice;

  const buildCustomName = () => {
    const parts = [getShortCutLabel(selectedCut), getShortColorLabel(selectedColor), activeZone.label, artwork?.name ? `Arte: ${artwork.name}` : null].filter(Boolean);
    return `Polo DTF (${parts.join(' · ')})`;
  };

  const buildCustomCartItem = () => {
    const minRecommendedPx = zoneId === 'pocket_10x10' ? 500 : zoneId === 'chest_a4' ? 1000 : 1400;
    const lowResWarning = Boolean(artwork && !artwork.isPreset && artwork.widthPx < minRecommendedPx);
    return {
      productId: '', productName: buildCustomName(), sizeId: selectedSize.id, sizeLabel: selectedSize.label,
      quantity, unitPrice, isCustomDtf: true, cutId: selectedCut.id, zoneId,
      colorId: selectedColor.id, colorName: selectedColor.name, customArtUrl: artwork?.src,
      customPlacement: {
        cutId: selectedCut.id, cutName: selectedCut.name, colorId: selectedColor.id,
        colorName: selectedColor.name, sizeId: selectedSize.id, sizeLabel: selectedSize.label,
        zoneId, zoneLabel: activeZone.label, side: activeZone.side === 'back' ? 'BACK' : 'FRONT',
        x: placement.x, y: placement.y, scale: placement.scale, rotation: placement.rotation,
        artworkName: artwork?.name || null, artworkWidthPx: artwork?.widthPx ?? null,
        artworkHeightPx: artwork?.heightPx ?? null, minRecommendedPx, lowResWarning,
      },
    };
  };

  const handleAddToCart = () => addItem(buildCustomCartItem(), true);

  const handleProceedToCheckout = () => {
    const item = buildCustomCartItem();
    try { sessionStorage.setItem('amias_direct_checkout_item', JSON.stringify(item)); } catch { /* ignore */ }
    const query = new URLSearchParams({
      customMode: 'true', productName: item.productName, cutId: selectedCut.id, zoneId,
      sizeId: selectedSize.id, sizeLabel: selectedSize.label, colorId: selectedColor.id,
      colorName: selectedColor.name, qty: String(quantity), price: String(unitPrice),
    });
    router.push(`/checkout?${query.toString()}`);
  };

  return (
    <div className="lg:col-span-6 bg-white border border-[#e8e8e8] rounded-3xl p-4 sm:p-8 flex flex-col justify-between space-y-5 sm:space-y-6">
      <div className="space-y-5 sm:space-y-6">
        <div className="flex flex-col items-center text-center sm:flex-row sm:items-start sm:justify-between sm:text-left gap-3 sm:gap-4 border-b border-[#f0f0f0] pb-4">
          <div className="space-y-1">
            <span className="text-[11px] uppercase tracking-[0.2em] font-bold text-[#9A7634] block">Estudio a Medida</span>
            <h1 className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-[#121212]">Prenda Personalizada DTF</h1>
          </div>
          <div className="text-center sm:text-right">
            <span className="inline-block bg-[#121212] text-[#E6C987] border border-[#C9A45C]/50 text-sm font-bold px-4 py-1.5 rounded-full font-mono tabular-nums">
              {formatCurrencyPEN(totalPrice)}
            </span>
            <span className="text-[10px] font-mono text-neutral-500 block mt-1 tabular-nums">
              Base {formatCurrencyPEN(pricing.cutBasePrice)} + Zona {formatCurrencyPEN(pricing.zoneExtraPrice)}
              {pricing.discountPercent > 0 ? ` (-${pricing.discountPercent}% vol.)` : ''}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-1.5 bg-[#f5f5f5] p-1 rounded-full border border-[#e8e8e8]">
          <button type="button" onClick={() => setActiveTab('garment')} className={`h-9 rounded-full text-xs font-bold transition cursor-pointer ${activeTab === 'garment' ? 'bg-white text-[#121212] shadow-xs' : 'text-neutral-500 hover:text-[#121212]'}`}>1. Prenda y Talla</button>
          <button type="button" onClick={() => setActiveTab('design')} className={`h-9 rounded-full text-xs font-bold transition cursor-pointer ${activeTab === 'design' ? 'bg-white text-[#121212] shadow-xs' : 'text-neutral-500 hover:text-[#121212]'}`}>2. Diseño y Posición</button>
        </div>

        <div className="grid grid-cols-1">
          <div
            aria-hidden={activeTab !== 'garment'}
            className={`col-start-1 row-start-1 flex flex-col justify-between gap-5 transition-opacity duration-150 ${
              activeTab === 'garment' ? 'opacity-100 visible' : 'opacity-0 invisible pointer-events-none select-none'
            }`}
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-600">
                  Silueta / Corte
                </span>
                <span className="text-[11px] font-mono text-neutral-500">
                  {selectedCut.grammageGsm}g GSM
                </span>
              </div>
              <div className={`grid gap-2.5 ${cuts.length === 2 ? 'grid-cols-2' : 'grid-cols-3'}`}>
                {cuts.map((cut) => {
                  const active = cut.id === selectedCut.id;
                  return (
                    <button
                      key={cut.id}
                      type="button"
                      onClick={() => onSelectCut(cut.id)}
                      title={cut.name}
                      className={`h-14 px-2 rounded-xl border text-center flex flex-col items-center justify-center transition cursor-pointer ${
                        active ? 'border-[#121212] bg-[#121212] text-white' : 'border-[#e8e8e8] bg-[#fafafa] text-[#121212] hover:border-neutral-400'
                      }`}
                    >
                      <span className="text-xs font-bold leading-tight">{getShortCutLabel(cut)}</span>
                      <span className={`text-[10px] font-mono mt-0.5 ${active ? 'text-neutral-300' : 'text-neutral-500'}`}>
                        {cut.grammageGsm}g
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-600">
                  Color Reactivo
                </span>
                <div className="flex items-center gap-2.5">
                  <span className="text-[11px] font-medium text-neutral-500">{selectedColor.name}</span>
                  {onRequestColor && (
                    <button
                      type="button"
                      onClick={onRequestColor}
                      className="btn-gold-invite px-2.5 py-0.5 rounded-full border border-[#C9A45C]/50 bg-[#faf6ec] text-[10px] font-semibold text-[#9A7634] hover:bg-[#121212] hover:text-[#E6C987] hover:border-[#121212] transition cursor-pointer"
                    >
                      Sugerir otro color
                    </button>
                  )}
                </div>
              </div>
              <div className="grid grid-cols-4 gap-2.5">
                {colors.map((c) => {
                  const active = c.id === selectedColor.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => onSelectColor(c.id)}
                      title={c.name}
                      className={`h-11 px-2 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                        active ? 'border-[#121212] bg-[#121212] text-white' : 'border-[#e8e8e8] bg-[#fafafa] text-[#121212] hover:border-neutral-400'
                      }`}
                    >
                      <span className="w-2.5 h-2.5 rounded-full border border-neutral-300 shrink-0" style={{ backgroundColor: c.hexCode }} />
                      <span className="truncate">{getShortColorLabel(c)}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-600">
                  Talla Oficial
                </span>
                <div className="flex items-center gap-3">
                  <span className="text-[11px] font-mono text-neutral-500 tabular-nums">
                    {selectedSize.chestCm} × {selectedSize.lengthCm} cm
                  </span>
                  {onOpenSizeGuide && (
                    <button
                      type="button"
                      onClick={onOpenSizeGuide}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#9A7634] hover:text-[#121212] underline underline-offset-4 cursor-pointer"
                    >
                      <Ruler className="w-3 h-3" />
                      <span>Guía de tallas</span>
                    </button>
                  )}
                </div>
              </div>
              <div className="grid grid-cols-4 gap-2.5">
                {sizes.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => onSelectSize(s.id)}
                    className={`h-11 rounded-xl border text-xs font-mono font-bold text-center transition cursor-pointer ${
                      s.id === selectedSize.id
                        ? 'border-[#121212] bg-[#121212] text-white'
                        : 'border-[#e8e8e8] bg-[#fafafa] text-[#121212] hover:border-neutral-400'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div
            aria-hidden={activeTab !== 'design'}
            className={`col-start-1 row-start-1 flex flex-col justify-between gap-5 transition-opacity duration-150 ${
              activeTab === 'design' ? 'opacity-100 visible' : 'opacity-0 invisible pointer-events-none select-none'
            }`}
          >
            <div className="space-y-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-600 block">
                Área de Impresión DTF
              </span>
              <div className={`grid gap-2.5 ${zones.length > 3 ? 'grid-cols-2 sm:grid-cols-3' : 'grid-cols-3'}`}>
                {zones.map((z) => {
                  const active = z.id === zoneId;
                  return (
                    <button
                      key={z.id}
                      type="button"
                      onClick={() => onSelectZone(z.id)}
                      className={`h-14 px-2 rounded-xl border text-center flex flex-col items-center justify-center transition cursor-pointer ${
                        active ? 'border-[#121212] bg-[#121212] text-white' : 'border-[#e8e8e8] bg-[#fafafa] text-[#121212] hover:border-neutral-400'
                      }`}
                    >
                      <span className="text-xs font-bold leading-tight">{z.label}</span>
                      <span className={`text-[10px] font-mono mt-0.5 ${active ? 'text-neutral-300' : 'text-neutral-500'}`}>
                        +{formatCurrencyPEN(z.extraPricePen)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <DtfArtworkUploader artwork={artwork} zoneId={zoneId} onSelectArtwork={onSelectArtwork} />

            <div className="grid grid-cols-2 gap-4 text-xs pt-1">
              <label className="space-y-1.5 block">
                <span className="flex justify-between font-semibold text-neutral-700">
                  <span>Escala</span>
                  <span className="font-mono tabular-nums">{Math.round(placement.scale * 100)}%</span>
                </span>
                <input type="range" min={30} max={135} value={Math.round(placement.scale * 100)} onChange={(e) => onChangePlacement({ ...placement, scale: Number(e.target.value) / 100 })} className="w-full accent-[#C9A45C] cursor-pointer" />
              </label>
              <label className="space-y-1.5 block">
                <span className="flex justify-between font-semibold text-neutral-700">
                  <span>Rotación</span>
                  <span className="font-mono tabular-nums">{placement.rotation}°</span>
                </span>
                <input type="range" min={-45} max={45} value={placement.rotation} onChange={(e) => onChangePlacement({ ...placement, rotation: Number(e.target.value) })} className="w-full accent-[#C9A45C] cursor-pointer" />
              </label>
            </div>
          </div>
        </div>
      </div>

      <div className="pt-4 border-t border-[#e8e8e8] flex flex-wrap sm:flex-nowrap items-center gap-2.5">
        <div className="inline-flex items-center h-12 px-1.5 rounded-full border border-[#cccccc] focus-within:border-[#121212] bg-[#fafafa] transition-colors shrink-0">
          <button type="button" onClick={() => onChangeQuantity(Math.max(1, quantity - 1))} disabled={quantity <= 1} aria-label="Disminuir cantidad" className="w-8 h-8 flex items-center justify-center text-neutral-500 hover:text-[#121212] disabled:opacity-30 cursor-pointer"><Minus className="w-3.5 h-3.5" /></button>
          <input type="number" min={1} max={500} value={quantity} aria-label="Cantidad" onChange={(e) => onChangeQuantity(Math.max(1, Math.min(500, Math.trunc(Number(e.target.value) || 1))))} className="w-9 bg-transparent text-xs font-mono font-bold tabular-nums text-[#121212] text-center focus:outline-none focus-visible:shadow-none" />
          <button type="button" onClick={() => onChangeQuantity(Math.min(500, quantity + 1))} disabled={quantity >= 500} aria-label="Aumentar cantidad" className="w-8 h-8 flex items-center justify-center text-neutral-500 hover:text-[#121212] disabled:opacity-30 cursor-pointer"><Plus className="w-3.5 h-3.5" /></button>
        </div>
        <button type="button" onClick={handleAddToCart} className="flex-1 h-12 rounded-full bg-[#121212] hover:bg-neutral-900 border border-[#121212] hover:border-[#C9A45C] text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition cursor-pointer whitespace-nowrap px-4">
          <ShoppingBag className="w-4 h-4 text-[#E6C987]" />
          <span>Agregar al Carrito</span>
        </button>
        <button type="button" onClick={handleProceedToCheckout} className="h-12 px-5 rounded-full border border-[#cccccc] hover:border-[#121212] bg-white text-[#121212] font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 transition cursor-pointer whitespace-nowrap">
          <span>Pagar</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
