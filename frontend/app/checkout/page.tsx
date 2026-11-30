'use client';

import React, { Suspense } from 'react';
import { Sparkles } from 'lucide-react';
import { Header } from '../../components/layout/Header';
import { CheckoutSuccessView } from '../../features/checkout/components/CheckoutSuccessView';
import { CheckoutFormAndSummary } from '../../features/checkout/components/CheckoutFormAndSummary';
import { useCheckoutPage } from '../../features/checkout/hooks/useCheckoutPage';

function CheckoutContent() {
  const {
    router,
    cartItems,
    loadingItems,
    isDirectMode,
    subtotalAmount,
    shippingCost,
    totalAmount,
    customerName,
    setCustomerName,
    customerPhone,
    setCustomerPhone,
    deliveryForm,
    setDeliveryForm,
    autofilledFromAccount,
    operationCode,
    setOperationCode,
    voucherFile,
    voucherDataUrl,
    isSubmitting,
    errorMessage,
    successOrder,
    updateQuantity,
    removeItem,
    handleFileChange,
    handleSubmitCheckout,
  } = useCheckoutPage();

  return (
    <main className="max-w-7xl mx-auto px-6 lg:px-12 py-10">
      {successOrder ? (
        <CheckoutSuccessView
          successOrder={successOrder}
          onNavigateProfile={() => router.push('/profile')}
          onNavigateCatalog={() => router.push('/catalog')}
        />
      ) : (
        <CheckoutFormAndSummary
          cartItems={cartItems}
          loadingItems={loadingItems}
          isCartMode={!isDirectMode}
          subtotalAmount={subtotalAmount}
          shippingCost={shippingCost}
          totalAmount={totalAmount}
          customerName={customerName}
          customerPhone={customerPhone}
          deliveryForm={deliveryForm}
          autofilledFromAccount={autofilledFromAccount}
          operationCode={operationCode}
          voucherFile={voucherFile}
          voucherDataUrl={voucherDataUrl}
          isSubmitting={isSubmitting}
          errorMessage={errorMessage}
          onChangeCustomerName={setCustomerName}
          onChangeCustomerPhone={setCustomerPhone}
          onChangeDeliveryForm={setDeliveryForm}
          onChangeOperationCode={setOperationCode}
          onFileChange={handleFileChange}
          onUpdateItemQuantity={updateQuantity}
          onRemoveItem={removeItem}
          onSubmit={handleSubmitCheckout}
        />
      )}
    </main>
  );
}

export default function CheckoutPage() {
  return (
    <div className="min-h-screen bg-white text-[#121212] font-sans selection:bg-neutral-900 selection:text-white flex flex-col justify-between">
      <div className="bg-[#121212] text-white text-[11px] tracking-[0.15em] uppercase text-center py-2.5 px-4 font-semibold flex items-center justify-center gap-2">
        <Sparkles className="w-3.5 h-3.5 text-amber-300" />
        <span>PAGO SEGURO • YAPE / PLIN / BANCOS • ATENCIÓN DIRECTA TALLER AMIAS</span>
      </div>

      <Header />

      <Suspense
        fallback={
          <div className="py-16 text-center text-xs font-bold uppercase tracking-widest text-neutral-400">
            Cargando checkout...
          </div>
        }
      >
        <CheckoutContent />
      </Suspense>

      <footer className="border-t border-[#e8e8e8] bg-[#fbfbfb] py-8 text-center text-[11px] text-neutral-400">
        © 2026 AMIAS. Todos los derechos reservados. Lima, Perú.
      </footer>
    </div>
  );
}
