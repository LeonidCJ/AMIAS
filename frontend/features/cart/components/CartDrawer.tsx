'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { X, ShoppingBag, Minus, Plus, Trash2, ArrowRight, Sparkles } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatCurrencyPEN } from '../../../lib/utils/format-currency';
import { ChristmasCardCornerHolly } from '../../../components/holiday/ChristmasDecor';
import { ConfirmAlertDialog } from '../../../components/ui/ConfirmAlertDialog';

export const CartDrawer: React.FC = () => {
  const router = useRouter();
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const {
    items,
    totalItems,
    subtotal,
    isDrawerOpen,
    closeDrawer,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCart();

  useEffect(() => {
    if (!isDrawerOpen) {
      setConfirmClearOpen(false);
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !confirmClearOpen) closeDrawer();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isDrawerOpen, confirmClearOpen, closeDrawer]);

  if (!isDrawerOpen) return null;

  const handleCheckout = () => {
    closeDrawer();
    router.push('/checkout?from=cart');
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end font-sans">
      <div
        onClick={closeDrawer}
        aria-hidden="true"
        className="fixed inset-0 bg-black/50 backdrop-blur-[2px] transition-opacity"
      />

      <aside
        role="dialog"
        aria-label="Bolsa de compras"
        className="relative z-10 w-full max-w-md bg-white h-full shadow-2xl border-l border-[#e8e8e8] flex flex-col"
      >
        <div className="relative px-6 py-5 border-b border-[#e8e8e8] flex items-center justify-between">
          <ChristmasCardCornerHolly position="top-left" />
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#121212]" />
            <div>
              <h2 className="font-display text-base font-bold tracking-tight text-[#121212]">
                Tu Bolsa AMIAS
              </h2>
              <span className="text-[11px] font-mono text-neutral-500">
                {totalItems} {totalItems === 1 ? 'prenda seleccionada' : 'prendas seleccionadas'}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={closeDrawer}
            aria-label="Cerrar bolsa"
            className="w-9 h-9 rounded-full border border-[#e5e5e5] hover:border-[#121212] flex items-center justify-center text-neutral-600 hover:text-[#121212] transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12 space-y-4">
              <div className="w-14 h-14 rounded-full bg-neutral-100 border border-[#e8e8e8] flex items-center justify-center text-neutral-400">
                <ShoppingBag className="w-6 h-6" />
              </div>
              <div className="space-y-1 max-w-xs">
                <p className="text-sm font-bold text-[#121212]">Tu bolsa está vacía</p>
                <p className="text-xs text-neutral-500 leading-relaxed">
                  Agrega polos del catálogo de conciertos o diseña una prenda DTF personalizada.
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    closeDrawer();
                    router.push('/catalog');
                  }}
                  className="px-5 py-2.5 rounded-full bg-[#121212] text-white text-xs font-bold uppercase tracking-wider hover:bg-neutral-800 transition cursor-pointer"
                >
                  Ver Catálogo
                </button>
                <button
                  type="button"
                  onClick={() => {
                    closeDrawer();
                    router.push('/custom');
                  }}
                  className="px-5 py-2.5 rounded-full border border-[#cccccc] text-[#121212] text-xs font-bold uppercase tracking-wider hover:border-[#121212] transition cursor-pointer"
                >
                  Personalizar
                </button>
              </div>
            </div>
          ) : (
            items.map((item, idx) => (
              <div
                key={`${item.productId || 'dtf'}-${item.sizeId}-${idx}`}
                className="p-3.5 rounded-2xl border border-[#e8e8e8] bg-[#fafafa] flex gap-3.5 items-start"
              >
                <div className="w-16 h-20 rounded-xl bg-white border border-[#e5e5e5] overflow-hidden shrink-0 flex items-center justify-center">
                  {item.imageUrl || item.customArtUrl ? (
                    <img
                      src={item.imageUrl || item.customArtUrl}
                      alt={item.productName}
                      className={`w-full h-full ${
                        item.imageUrl ? 'object-cover' : 'object-contain p-1.5 bg-[#fafafa]'
                      }`}
                    />
                  ) : (
                    <div className="w-full h-full bg-[#121212] text-[#E6C987] flex flex-col items-center justify-center p-1 text-center">
                      <Sparkles className="w-4 h-4 mb-0.5" />
                      <span className="text-[9px] font-mono font-bold uppercase">
                        {item.isCustomDtf ? 'DTF' : 'AMIAS'}
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex-1 min-w-0 space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-xs font-bold text-[#121212] leading-snug line-clamp-2">
                      {item.productName}
                    </h3>
                    <button
                      type="button"
                      onClick={() => removeItem(idx)}
                      aria-label={`Quitar ${item.productName}`}
                      className="p-1 text-neutral-400 hover:text-red-600 rounded-lg transition cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-neutral-500">
                    <span className="px-2 py-0.5 rounded-md bg-white border border-[#e5e5e5] font-mono font-semibold text-[#121212]">
                      Talla {item.sizeLabel}
                    </span>
                    {item.cutName && (
                      <span className="px-2 py-0.5 rounded-md bg-white border border-[#e5e5e5] text-[10px] font-medium text-neutral-700">
                        {item.cutName}
                      </span>
                    )}
                    {item.colorName && (
                      <span className="px-2 py-0.5 rounded-md bg-white border border-[#e5e5e5] text-[10px] font-medium text-neutral-700">
                        {item.colorName}
                      </span>
                    )}
                    {item.isCustomDtf && (
                      <span className="px-2 py-0.5 rounded-md bg-[#121212] text-[#E6C987] text-[10px] font-mono font-bold">
                        A medida
                      </span>
                    )}
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <div className="inline-flex items-center border border-[#d4d4d4] bg-white rounded-full h-7 px-1">
                      <button
                        type="button"
                        onClick={() => updateQuantity(idx, item.quantity - 1)}
                        aria-label="Disminuir cantidad"
                        className="w-6 h-6 flex items-center justify-center text-neutral-600 hover:text-[#121212] cursor-pointer"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="px-2 text-xs font-mono font-bold tabular-nums text-[#121212]">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(idx, item.quantity + 1)}
                        aria-label="Aumentar cantidad"
                        className="w-6 h-6 flex items-center justify-center text-neutral-600 hover:text-[#121212] cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>

                    <span className="text-xs font-mono font-extrabold text-[#121212] tabular-nums">
                      {formatCurrencyPEN(item.unitPrice * item.quantity)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-[#e8e8e8] bg-white px-6 py-5 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase tracking-wider font-bold text-neutral-500">
                Total del Pedido
              </span>
              <span className="text-lg font-mono font-extrabold text-[#121212] tabular-nums">
                {formatCurrencyPEN(subtotal)}
              </span>
            </div>

            <button
              type="button"
              onClick={handleCheckout}
              className="w-full h-12 rounded-full bg-[#121212] hover:bg-neutral-800 border border-[#121212] hover:border-[#C9A45C] text-white text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <span>Continuar al Pago</span>
              <ArrowRight className="w-4 h-4 text-[#E6C987]" />
            </button>

            <div className="flex items-center justify-between text-[11px]">
              <button
                type="button"
                onClick={closeDrawer}
                className="font-semibold text-neutral-600 hover:text-[#121212] underline underline-offset-4 cursor-pointer"
              >
                Seguir comprando
              </button>
              <button
                type="button"
                onClick={() => setConfirmClearOpen(true)}
                className="font-semibold text-neutral-400 hover:text-red-600 transition cursor-pointer"
              >
                Vaciar bolsa
              </button>
            </div>
          </div>
        )}
      </aside>

      <ConfirmAlertDialog
        open={confirmClearOpen}
        title="¿Vaciar tu bolsa de compras?"
        description={`Se quitarán ${totalItems} ${totalItems === 1 ? 'prenda seleccionada' : 'prendas seleccionadas'} de tu bolsa actual.`}
        confirmLabel="Sí, vaciar bolsa"
        onConfirm={() => {
          clearCart();
          setConfirmClearOpen(false);
        }}
        onCancel={() => setConfirmClearOpen(false)}
      />
    </div>
  );
};
