'use client';

import React from 'react';
import { Upload, AlertCircle, ShieldCheck, ArrowRight, CheckCircle2, RotateCcw, RotateCw } from 'lucide-react';
import { CartItem } from '../types/checkout.types';
import { DeliverySelectorSection } from '../../../components/delivery/DeliverySelectorSection';
import { DeliveryFormValues } from '../../../lib/delivery/delivery-policy';
import { CheckoutPaymentMethodsBox } from './CheckoutPaymentMethodsBox';
import { CheckoutOrderSummaryCard } from './CheckoutOrderSummaryCard';

export interface CheckoutFormAndSummaryProps {
  cartItems: CartItem[];
  loadingItems: boolean;
  isCartMode?: boolean;
  subtotalAmount: number;
  shippingCost: number;
  totalAmount: number;
  customerName: string;
  customerPhone: string;
  deliveryForm: DeliveryFormValues;
  autofilledFromAccount?: boolean;
  operationCode: string;
  voucherFile: File | null;
  voucherDataUrl: string;
  isSubmitting: boolean;
  errorMessage: string | null;
  onChangeCustomerName: (val: string) => void;
  onChangeCustomerPhone: (val: string) => void;
  onChangeDeliveryForm: (next: DeliveryFormValues) => void;
  onChangeOperationCode: (val: string) => void;
  onFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onRotateVoucher?: (deltaDegrees: 90 | -90) => void;
  onUpdateItemQuantity?: (index: number, nextQuantity: number) => void;
  onRemoveItem?: (index: number) => void;
  onSubmit: (e: React.FormEvent) => void;
}

export const CheckoutFormAndSummary: React.FC<CheckoutFormAndSummaryProps> = ({
  cartItems,
  loadingItems,
  isCartMode = false,
  subtotalAmount,
  shippingCost,
  totalAmount,
  customerName,
  customerPhone,
  deliveryForm,
  autofilledFromAccount = false,
  operationCode,
  voucherFile,
  voucherDataUrl,
  isSubmitting,
  errorMessage,
  onChangeCustomerName,
  onChangeCustomerPhone,
  onChangeDeliveryForm,
  onChangeOperationCode,
  onFileChange,
  onRotateVoucher,
  onUpdateItemQuantity,
  onRemoveItem,
  onSubmit,
}) => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
      <div className="lg:col-span-7 space-y-6 sm:space-y-8">
        <div className="text-center sm:text-left">
          <span className="text-xs uppercase tracking-[0.2em] font-bold text-neutral-400 block">
            PASO 1 DE 2 — PAGO DIRECTO
          </span>
          <h1 className="text-xl sm:text-2xl font-bold uppercase tracking-tight text-[#121212] mt-1">
            Métodos de Pago Disponibles
          </h1>
          <p className="text-xs text-neutral-500 mt-1">
            Transfiere o yapea el monto exacto y conserva tu número de operación y voucher.
          </p>
        </div>

        <CheckoutPaymentMethodsBox />

        <form onSubmit={onSubmit} className="space-y-6 border border-[#e8e8e8] p-4 sm:p-8 bg-white rounded-2xl shadow-sm">
          <div className="flex flex-col items-center text-center sm:flex-row sm:items-start sm:text-left justify-between gap-3">
            <div>
              <span className="text-xs uppercase tracking-[0.2em] font-bold text-neutral-400 block">
                PASO 2 DE 2 — REGISTRO Y VOUCHER
              </span>
              <h2 className="text-lg sm:text-xl font-bold uppercase text-[#121212] mt-0.5">
                Datos del Cliente y Comprobante
              </h2>
            </div>
            {autofilledFromAccount && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#121212] text-[#E6C987] border border-[#C9A45C]/50 text-[10px] font-mono font-bold uppercase">
                <CheckCircle2 className="w-3 h-3" />
                <span>Autocompletado de tu cuenta</span>
              </span>
            )}
          </div>

          {errorMessage && (
            <div className="p-4 bg-red-50 border border-red-300 text-red-800 text-xs font-semibold flex items-center gap-2 rounded-xl">
              <AlertCircle className="w-4 h-4 text-red-600" />
              <span>{errorMessage}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs uppercase font-bold text-neutral-700 block">
                Nombre Completo *
              </label>
              <input
                type="text"
                required
                value={customerName}
                onChange={(e) => onChangeCustomerName(e.target.value)}
                placeholder="Ej. Juan Pérez"
                className="w-full px-3.5 py-3 border border-[#cccccc] text-xs focus:outline-none focus:border-[#121212] rounded-xl"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs uppercase font-bold text-neutral-700 block">
                Teléfono de Contacto *
              </label>
              <input
                type="tel"
                required
                value={customerPhone}
                onChange={(e) => onChangeCustomerPhone(e.target.value)}
                placeholder="Ej. 900112233"
                className="w-full px-3.5 py-3 border border-[#cccccc] text-xs focus:outline-none focus:border-[#121212] rounded-xl"
              />
            </div>
          </div>

          <div className="pt-2 border-t border-[#efefef] space-y-3">
            <div>
              <span className="text-[10px] uppercase tracking-[0.18em] font-bold text-[#9A7634] block">
                Modalidad y Dirección de Entrega
              </span>
              <h3 className="text-sm font-bold text-[#121212] mt-0.5">
                Lima (Motorizado S/ 12) o Provincia (Shalom)
              </h3>
            </div>
            <DeliverySelectorSection
              values={deliveryForm}
              onChange={onChangeDeliveryForm}
              requireForCheckout
            />
          </div>

          <div className="space-y-1 pt-2 border-t border-[#efefef]">
            <label className="text-xs uppercase font-bold text-neutral-700 block">
              Número de Operación del Voucher * (Yape / Plin / Banco)
            </label>
            <input
              type="text"
              required
              value={operationCode}
              onChange={(e) => onChangeOperationCode(e.target.value)}
              placeholder="Ej. 089764"
              className="w-full px-3.5 py-3 border border-[#cccccc] text-xs font-mono focus:outline-none focus:border-[#121212] rounded-xl"
            />
            <p className="text-[10px] text-neutral-400 pt-0.5">
              Se verificará la unicidad criptográfica de este código para prevenir duplicados.
            </p>
          </div>

          <div className="space-y-1">
            <label className="text-xs uppercase font-bold text-neutral-700 block">
              Adjuntar Foto o PDF del Voucher *
            </label>
            <div className="border border-dashed border-neutral-300 hover:border-neutral-900 bg-neutral-50 p-5 rounded-xl text-center cursor-pointer transition">
              <input
                type="file"
                id="voucher-file"
                accept="image/jpeg,image/png,application/pdf"
                onChange={onFileChange}
                className="hidden"
              />
              <label htmlFor="voucher-file" className="cursor-pointer block space-y-2">
                {voucherDataUrl && voucherDataUrl.startsWith('data:image/') ? (
                  <div className="space-y-2">
                    <img
                      src={voucherDataUrl}
                      alt="Vista previa del voucher"
                      className="max-h-44 mx-auto rounded-lg border border-neutral-200 shadow-xs object-contain bg-white p-1"
                    />
                    <span className="text-xs font-bold text-emerald-700 inline-flex items-center justify-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      <span>{voucherFile?.name} (Clic para cambiar imagen)</span>
                    </span>
                  </div>
                ) : (
                  <>
                    <Upload className="w-5 h-5 mx-auto text-neutral-500" />
                    <span className="text-xs font-semibold text-[#121212] inline-flex items-center justify-center gap-1.5">
                      {voucherFile ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          <span>{voucherFile.name}</span>
                        </>
                      ) : (
                        'Seleccionar comprobante (JPEG, PNG o PDF · Máx. 10 MB)'
                      )}
                    </span>
                  </>
                )}
                <span className="text-[10px] text-neutral-400 block">
                  Se calculará la firma criptográfica SHA-256 en memoria para validar la constancia.
                </span>
              </label>

              {voucherDataUrl && voucherDataUrl.startsWith('data:image/') && onRotateVoucher && (
                <div className="flex flex-wrap items-center justify-center gap-2 pt-3 mt-3 border-t border-neutral-200">
                  <button
                    type="button"
                    onClick={() => onRotateVoucher(-90)}
                    className="h-8 px-3 rounded-full bg-white border border-neutral-300 hover:border-[#121212] text-[11px] font-semibold text-[#121212] inline-flex items-center gap-1.5 transition cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Girar izquierda</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onRotateVoucher(90)}
                    className="h-8 px-3 rounded-full bg-white border border-neutral-300 hover:border-[#121212] text-[11px] font-semibold text-[#121212] inline-flex items-center gap-1.5 transition cursor-pointer"
                  >
                    <RotateCw className="w-3.5 h-3.5" />
                    <span>Girar derecha</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting || loadingItems || cartItems.length === 0}
            className="btn-dawn-primary w-full py-4 text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-2 transition active:scale-95 disabled:opacity-50 cursor-pointer"
          >
            <ShieldCheck className="w-4 h-4 text-amber-300" />
            <span>{isSubmitting ? 'Verificando y Registrando Pedido...' : 'Confirmar Pedido y Validar Comprobante'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </div>

      <CheckoutOrderSummaryCard
        cartItems={cartItems}
        loadingItems={loadingItems}
        isCartMode={isCartMode}
        subtotalAmount={subtotalAmount}
        shippingCost={shippingCost}
        deliveryMode={deliveryForm.deliveryMode}
        totalAmount={totalAmount}
        onUpdateItemQuantity={onUpdateItemQuantity}
        onRemoveItem={onRemoveItem}
      />
    </div>
  );
};
