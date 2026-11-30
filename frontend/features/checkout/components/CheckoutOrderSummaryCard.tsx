'use client';

import React from 'react';
import Link from 'next/link';
import { ShoppingBag, Minus, Plus, Trash2, Clock } from 'lucide-react';
import { formatCurrencyPEN } from '../../../lib/utils/format-currency';
import {
  DELIVERY_SCHEDULE_NOTICE,
  DeliveryMode,
} from '../../../lib/delivery/delivery-policy';
import { CartItem } from '../types/checkout.types';

export interface CheckoutOrderSummaryCardProps {
  cartItems: CartItem[];
  loadingItems: boolean;
  isCartMode?: boolean;
  subtotalAmount: number;
  shippingCost: number;
  deliveryMode: DeliveryMode;
  totalAmount: number;
  onUpdateItemQuantity?: (index: number, nextQuantity: number) => void;
  onRemoveItem?: (index: number) => void;
}

export const CheckoutOrderSummaryCard: React.FC<CheckoutOrderSummaryCardProps> = ({
  cartItems,
  loadingItems,
  isCartMode = false,
  subtotalAmount,
  shippingCost,
  deliveryMode,
  totalAmount,
  onUpdateItemQuantity,
  onRemoveItem,
}) => {
  return (
    <div className="lg:col-span-5 space-y-6">
      <div className="border border-[#e8e8e8] p-6 sm:p-8 bg-[#fafafa] rounded-2xl space-y-6 sticky top-28 shadow-sm">
        <div className="border-b border-[#e8e8e8] pb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-neutral-800" />
            <h2 className="text-lg font-bold uppercase text-[#121212]">Resumen del Pedido</h2>
          </div>
          <span className="text-xs font-mono text-neutral-400">PEN (S/)</span>
        </div>

        {loadingItems ? (
          <div className="py-8 text-center text-xs font-semibold uppercase tracking-widest text-neutral-400">
            Cargando prendas...
          </div>
        ) : cartItems.length === 0 ? (
          <div className="py-8 text-center space-y-3">
            <p className="text-xs text-neutral-500">
              Tu bolsa está vacía. Agrega prendas antes de confirmar el pago.
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              <Link
                href="/catalog"
                className="px-4 py-2 rounded-full bg-[#121212] text-white text-[11px] font-bold uppercase tracking-wider hover:bg-neutral-800 transition"
              >
                Ir al Catálogo
              </Link>
              <Link
                href="/custom"
                className="px-4 py-2 rounded-full border border-[#cccccc] text-[#121212] text-[11px] font-bold uppercase tracking-wider hover:border-[#121212] transition"
              >
                Personalizar DTF
              </Link>
            </div>
          </div>
        ) : (
          <div className="divide-y divide-neutral-200 text-xs font-sans space-y-3 pt-1">
            {cartItems.map((item, idx) => (
              <div
                key={`${item.productId || 'dtf'}-${item.sizeId}-${idx}`}
                className="pt-3 flex items-start justify-between gap-3"
              >
                <div className="space-y-1 min-w-0 flex-1">
                  <h4 className="font-bold text-[#121212] leading-snug">{item.productName}</h4>
                  <span className="text-[11px] text-neutral-500 block">
                    Talla: <strong className="text-neutral-800">{item.sizeLabel}</strong>
                    {item.cutName ? ` · ${item.cutName}` : ''}
                    {item.colorName ? ` · ${item.colorName}` : ''} ·{' '}
                    {formatCurrencyPEN(item.unitPrice)} c/u
                  </span>
                  {isCartMode && onUpdateItemQuantity ? (
                    <div className="flex items-center gap-2 pt-1">
                      <div className="inline-flex items-center border border-[#d4d4d4] bg-white rounded-full h-6 px-1">
                        <button
                          type="button"
                          onClick={() => onUpdateItemQuantity(idx, item.quantity - 1)}
                          aria-label="Disminuir cantidad"
                          className="w-5 h-5 flex items-center justify-center text-neutral-600 hover:text-[#121212] cursor-pointer"
                        >
                          <Minus className="w-2.5 h-2.5" />
                        </button>
                        <span className="px-1.5 text-[11px] font-mono font-bold tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateItemQuantity(idx, item.quantity + 1)}
                          aria-label="Aumentar cantidad"
                          className="w-5 h-5 flex items-center justify-center text-neutral-600 hover:text-[#121212] cursor-pointer"
                        >
                          <Plus className="w-2.5 h-2.5" />
                        </button>
                      </div>
                      {onRemoveItem && (
                        <button
                          type="button"
                          onClick={() => onRemoveItem(idx)}
                          aria-label={`Eliminar ${item.productName}`}
                          className="text-neutral-400 hover:text-red-600 p-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  ) : (
                    <span className="text-[11px] text-neutral-500 block">
                      Cantidad: <strong className="text-neutral-800">{item.quantity}</strong>
                    </span>
                  )}
                </div>
                <span className="font-mono font-bold text-[#121212] shrink-0 tabular-nums">
                  {formatCurrencyPEN(item.unitPrice * item.quantity)}
                </span>
              </div>
            ))}
          </div>
        )}

        {isCartMode && cartItems.length > 0 && (
          <Link
            href="/catalog"
            className="text-[11px] font-semibold text-neutral-600 hover:text-[#121212] underline underline-offset-4 inline-block"
          >
            + Seguir agregando prendas del catálogo
          </Link>
        )}

        <div className="border-t border-[#e8e8e8] pt-3 space-y-2 text-xs">
          <div className="flex items-center justify-between text-neutral-600">
            <span>Subtotal prendas</span>
            <span className="font-mono font-semibold text-[#121212]">
              {formatCurrencyPEN(subtotalAmount)}
            </span>
          </div>
          <div className="flex items-center justify-between text-neutral-600">
            <span>
              {deliveryMode === 'LIMA_COURIER'
                ? 'Envío Motorizado Lima'
                : 'Envío Shalom (Agencia)'}
            </span>
            <span className="font-mono font-semibold text-[#121212]">
              {deliveryMode === 'LIMA_COURIER'
                ? formatCurrencyPEN(shippingCost)
                : 'Pago en destino (S/ 0.00)'}
            </span>
          </div>
        </div>

        <div className="border-t-2 border-[#121212] pt-4 flex items-center justify-between text-sm">
          <span className="font-extrabold uppercase text-[#121212]">Total A Pagar</span>
          <span className="font-mono font-extrabold text-lg text-[#121212]">
            {formatCurrencyPEN(totalAmount)}
          </span>
        </div>

        <p className="text-[11px] text-neutral-500 flex items-center gap-1.5 pt-1">
          <Clock className="w-3.5 h-3.5 text-[#9A7634] shrink-0" />
          <span>{DELIVERY_SCHEDULE_NOTICE}</span>
        </p>
      </div>
    </div>
  );
};
