'use client';

import React, { useEffect, useState } from 'react';
import { Percent } from 'lucide-react';
import { formatCurrencyPEN } from '../../../lib/utils/format-currency';
import { getDiscountPercent, getEffectiveProductPrice } from '../../../lib/utils/pricing';

export type DiscountUpdatePayload = { discountPercent?: number; promotionalPrice?: number | null };

interface ProductDiscountControlProps {
  productName: string;
  basePrice: number;
  discountPercent?: number | null;
  promotionalPrice?: number | null;
  saving?: boolean;
  onApply: (payload: DiscountUpdatePayload) => void;
}

export function ProductDiscountControl({
  productName,
  basePrice,
  discountPercent,
  promotionalPrice,
  saving = false,
  onApply,
}: ProductDiscountControlProps) {
  const hasExactPromo =
    promotionalPrice !== undefined && promotionalPrice !== null && promotionalPrice > 0 && promotionalPrice < basePrice;
  const activePct = getDiscountPercent(discountPercent);
  const [mode, setMode] = useState<'pct' | 'pen'>(hasExactPromo ? 'pen' : 'pct');
  const [pctDraft, setPctDraft] = useState(String(activePct));
  const [priceDraft, setPriceDraft] = useState(
    getEffectiveProductPrice(basePrice, activePct, promotionalPrice).toFixed(2),
  );

  useEffect(() => {
    const exactPromo =
      promotionalPrice !== undefined && promotionalPrice !== null && promotionalPrice > 0 && promotionalPrice < basePrice;
    setMode(exactPromo ? 'pen' : 'pct');
    setPctDraft(String(activePct));
    setPriceDraft(getEffectiveProductPrice(basePrice, activePct, promotionalPrice).toFixed(2));
  }, [activePct, basePrice, promotionalPrice]);

  const computeApproxPct = (rawTarget: string): number => {
    const target = Number(rawTarget);
    if (!Number.isFinite(target) || target <= 0 || basePrice <= 0 || target >= basePrice) return 0;
    return Math.max(1, Math.min(90, Math.round((1 - target / basePrice) * 100)));
  };

  const parsedTargetPrice = Number(priceDraft);
  const hasValidTarget =
    Number.isFinite(parsedTargetPrice) && parsedTargetPrice > 0 && parsedTargetPrice < basePrice;

  const resolvedPct =
    mode === 'pen'
      ? computeApproxPct(priceDraft)
      : (() => {
          const parsed = Math.max(0, Math.min(90, Math.round(Number(pctDraft || 0))));
          return Number.isFinite(parsed) ? parsed : 0;
        })();

  const previewFinalPrice =
    mode === 'pen'
      ? hasValidTarget
        ? Math.max(Number((basePrice * 0.1).toFixed(2)), Number(parsedTargetPrice.toFixed(2)))
        : basePrice
      : getEffectiveProductPrice(basePrice, resolvedPct);

  const savedEffective = getEffectiveProductPrice(basePrice, activePct, promotionalPrice);
  const showPreview = mode === 'pen' ? Math.abs(previewFinalPrice - savedEffective) > 0.009 : resolvedPct !== activePct;

  const handleModeSwitch = (nextMode: 'pct' | 'pen') => {
    if (nextMode === mode) return;
    if (nextMode === 'pen') {
      setPriceDraft(getEffectiveProductPrice(basePrice, resolvedPct, promotionalPrice).toFixed(2));
    } else {
      setPctDraft(String(resolvedPct));
    }
    setMode(nextMode);
  };

  const handleApplyClick = () => {
    if (mode === 'pen') {
      if (!hasValidTarget) {
        onApply({ discountPercent: 0, promotionalPrice: null });
      } else {
        onApply({ promotionalPrice: Number(previewFinalPrice.toFixed(2)) });
      }
      return;
    }
    onApply({ discountPercent: resolvedPct, promotionalPrice: null });
  };

  return (
    <div className="space-y-1.5">
      <div className="flex items-center gap-1.5">
        <div className="inline-flex h-9 rounded-xl border border-[#cccccc] bg-white p-0.5 shrink-0">
          {(['pct', 'pen'] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => handleModeSwitch(m)}
              className={`px-2 rounded-lg text-[10px] font-bold transition cursor-pointer ${
                mode === m ? 'bg-[#121212] text-white' : 'text-neutral-500 hover:text-[#121212]'
              }`}
            >
              {m === 'pct' ? '%' : 'S/'}
            </button>
          ))}
        </div>

        <div className="relative flex-1">
          {mode === 'pct' ? (
            <>
              <input
                type="number"
                min={0}
                max={90}
                aria-label={`Porcentaje de descuento para ${productName}`}
                value={pctDraft}
                onChange={(e) => setPctDraft(e.target.value)}
                className="w-full h-9 pl-3 pr-7 bg-white border border-[#cccccc] focus:border-[#121212] rounded-xl text-xs font-mono font-bold text-[#121212] focus:outline-none"
              />
              <Percent className="w-3 h-3 text-neutral-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </>
          ) : (
            <input
              type="number"
              min={1}
              max={basePrice}
              step="0.01"
              aria-label={`Precio promocional en soles para ${productName}`}
              value={priceDraft}
              onChange={(e) => setPriceDraft(e.target.value)}
              placeholder={basePrice.toFixed(2)}
              className="w-full h-9 px-3 bg-white border border-[#cccccc] focus:border-[#121212] rounded-xl text-xs font-mono font-bold text-[#121212] focus:outline-none"
            />
          )}
        </div>

        <button
          type="button"
          disabled={saving}
          onClick={handleApplyClick}
          className="h-9 min-w-[68px] px-3 rounded-xl bg-[#121212] hover:bg-neutral-800 text-white text-[10px] font-bold uppercase tracking-wider transition cursor-pointer disabled:opacity-50 whitespace-nowrap"
        >
          {saving ? '...' : 'Aplicar'}
        </button>

        {activePct > 0 && (
          <button
            type="button"
            disabled={saving}
            onClick={() => onApply({ discountPercent: 0, promotionalPrice: null })}
            className="h-9 px-2.5 rounded-xl border border-neutral-300 hover:border-red-500 hover:text-red-600 text-[10px] font-bold uppercase transition cursor-pointer disabled:opacity-50"
          >
            Quitar
          </button>
        )}
      </div>

      <p className="text-[11px] font-mono min-h-[18px] leading-[18px] px-0.5 text-[#9A7634]">
        {showPreview
          ? resolvedPct > 0
            ? `Se mostrará en ${formatCurrencyPEN(previewFinalPrice)} (aprox. -${resolvedPct}%)`
            : `Sin descuento · ${formatCurrencyPEN(basePrice)}`
          : '\u00A0'}
      </p>
    </div>
  );
}
