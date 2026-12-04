'use client';

import React, { Suspense } from 'react';
import { StorefrontShell } from '../../components/layout/StorefrontShell';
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
    handleRotateVoucher,
    handleSubmitCheckout,
  } = useCheckoutPage();

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 py-6 sm:py-10">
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
          onRotateVoucher={handleRotateVoucher}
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
    <StorefrontShell announcementText="PAGO SEGURO • YAPE / PLIN / BANCOS • ATENCIÓN DIRECTA TALLER AMIAS">
      <Suspense
        fallback={
          <div className="py-16 text-center text-xs font-bold uppercase tracking-widest text-neutral-400">
            Cargando checkout...
          </div>
        }
      >
        <CheckoutContent />
      </Suspense>
    </StorefrontShell>
  );
}
