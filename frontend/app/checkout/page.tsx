'use client';

import React, { useEffect, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Sparkles } from 'lucide-react';
import { Header } from '../../components/layout/Header';
import { generateWhatsAppOrderLink } from '../../lib/utils/whatsapp-link';
import { ordersApi, paymentsApi } from '../../lib/api';
import { useCart } from '../../features/cart/context/CartContext';
import { CartItem, ConfirmedOrderSummary } from '../../features/checkout/types/checkout.types';
import { CheckoutSuccessView } from '../../features/checkout/components/CheckoutSuccessView';
import { CheckoutFormAndSummary } from '../../features/checkout/components/CheckoutFormAndSummary';

function CheckoutContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { items: storedCartItems, hydrated: cartHydrated, updateQuantity, removeItem, clearCart } = useCart();
  const [directItems, setDirectItems] = useState<CartItem[]>([]);
  const [isDirectMode, setIsDirectMode] = useState<boolean>(false);
  const [loadingItems, setLoadingItems] = useState<boolean>(true);

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [autofilledFromAccount, setAutofilledFromAccount] = useState(false);
  const [operationCode, setOperationCode] = useState('');
  const [voucherFile, setVoucherFile] = useState<File | null>(null);
  const [voucherDataUrl, setVoucherDataUrl] = useState<string>('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [pendingCreatedOrder, setPendingCreatedOrder] = useState<{
    id: string;
    orderNumber: string;
    customerName: string;
    totalAmount: number;
  } | null>(null);
  const [successOrder, setSuccessOrder] = useState<ConfirmedOrderSummary | null>(null);

  useEffect(() => {
    let cancelled = false;
    const token = localStorage.getItem('access_token') || '';
    const savedName = localStorage.getItem('user_name') || '';
    const savedPhone = localStorage.getItem('user_phone') || '';

    if (savedName) setCustomerName((prev) => prev || savedName);
    if (savedPhone) setCustomerPhone((prev) => prev || savedPhone);

    if (!token) return;

    ordersApi
      .getMyProfileAndPattern(token)
      .then((data) => {
        if (cancelled || !data?.profile) return;
        const pName = (data.profile.customerName || '').trim();
        const pPhone = (data.profile.customerPhone || '').trim();
        if (pName) {
          setCustomerName((prev) => prev || pName);
          localStorage.setItem('user_name', pName);
        }
        if (pPhone) {
          setCustomerPhone((prev) => prev || pPhone);
          localStorage.setItem('user_phone', pPhone);
        }
        if (pName || pPhone) setAutofilledFromAccount(true);
      })
      .catch(() => {
        // Conserva valores locales si la sesión aún no tiene historial en servidor
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const customMode = searchParams.get('customMode') === 'true';
    const pId = searchParams.get('productId');
    const pName = searchParams.get('productName');
    const cutId = searchParams.get('cutId') || undefined;
    const zoneId = searchParams.get('zoneId') || undefined;
    const sId = searchParams.get('sizeId');
    const sLabel = searchParams.get('sizeLabel');
    const cId = searchParams.get('colorId') || undefined;
    const cName = searchParams.get('colorName');
    const qty = Math.max(1, Number(searchParams.get('qty')) || 1);
    const price = searchParams.get('price');

    if ((customMode || pId) && pName) {
      let draftItem: CartItem | null = null;
      if (customMode) {
        try {
          const rawDraft = sessionStorage.getItem('amias_direct_checkout_item');
          if (rawDraft) draftItem = JSON.parse(rawDraft);
        } catch { /* ignore storage read errors */ }
      }
      setIsDirectMode(true);
      setDirectItems([
        draftItem && draftItem.isCustomDtf
          ? { ...draftItem, quantity: qty, sizeId: sId || draftItem.sizeId }
          : {
              productId: pId || '',
              productName: customMode ? pName : cName ? `${pName} (${cName})` : pName,
              sizeId: sId || 'size-l',
              sizeLabel: sLabel || 'L',
              quantity: qty,
              unitPrice: price ? parseFloat(price) : 55.0,
              isCustomDtf: customMode,
              cutId,
              zoneId,
              colorId: cId,
              colorName: cName || undefined,
            },
      ]);
      setLoadingItems(false);
      return;
    }

    setIsDirectMode(false);
    setLoadingItems(!cartHydrated);
  }, [searchParams, cartHydrated]);

  const cartItems = isDirectMode ? directItems : storedCartItems;
  const totalAmount = cartItems.reduce((acc, item) => acc + item.unitPrice * item.quantity, 0);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      setVoucherFile(selectedFile);
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setVoucherDataUrl(reader.result);
        }
      };
      reader.readAsDataURL(selectedFile);
    }
  };

  const handleSubmitCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!customerName.trim() || !customerPhone.trim()) {
      setErrorMessage('Debes ingresar tu Nombre y Teléfono de contacto.');
      return;
    }
    if (!operationCode.trim()) {
      setErrorMessage('El Número de Operación del voucher es obligatorio.');
      return;
    }
    if (!voucherFile) {
      setErrorMessage('Debes adjuntar la foto o archivo del voucher de pago.');
      return;
    }

    try {
      setIsSubmitting(true);
      let createdOrder = pendingCreatedOrder;

      if (!createdOrder) {
        const orderData = await ordersApi.createCheckoutOrder({
          customerName: customerName.trim(),
          customerPhone: customerPhone.trim(),
          items: cartItems.map((i) => ({
            ...(i.productId ? { productId: i.productId } : {}),
            sizeId: i.sizeId,
            quantity: i.quantity,
            ...(i.colorId ? { colorId: i.colorId } : {}),
            ...(i.customArtUrl ? { customArtUrl: i.customArtUrl } : {}),
            ...(i.customPlacement ? { customPlacement: i.customPlacement } : {}),
            ...(i.isCustomDtf ? { isCustomDtf: true, cutId: i.cutId, zoneId: i.zoneId } : {}),
          })),
        });
        createdOrder = orderData.order;
        setPendingCreatedOrder(createdOrder);
      }

      await paymentsApi.uploadReceipt(voucherFile, createdOrder!.id, operationCode.trim());

      if (voucherDataUrl && typeof window !== 'undefined') {
        try {
          const existingCache = JSON.parse(localStorage.getItem('amias_voucher_cache') || '{}');
          existingCache[createdOrder!.id] = voucherDataUrl;
          existingCache[createdOrder!.orderNumber] = voucherDataUrl;
          existingCache[operationCode.trim()] = voucherDataUrl;
          localStorage.setItem('amias_voucher_cache', JSON.stringify(existingCache));
        } catch {
          // ignore storage quota errors
        }
      }

      const waLink = generateWhatsAppOrderLink({
        orderNumber: createdOrder!.orderNumber,
        customerName: createdOrder!.customerName,
        totalAmount: createdOrder!.totalAmount,
        operationCode: operationCode.trim(),
        items: cartItems,
      });

      localStorage.setItem('user_name', customerName.trim());
      localStorage.setItem('user_phone', customerPhone.trim());

      setPendingCreatedOrder(null);
      try { sessionStorage.removeItem('amias_direct_checkout_item'); } catch { /* ignore */ }
      if (!isDirectMode) clearCart();
      setSuccessOrder({
        orderNumber: createdOrder!.orderNumber,
        customerName: createdOrder!.customerName,
        customerPhone: customerPhone.trim(),
        operationCode: operationCode.trim(),
        totalAmount: createdOrder!.totalAmount,
        items: cartItems,
        waLink,
      });
    } catch (err: any) {
      setErrorMessage(err.message || 'Error inesperado durante el checkout.');
    } finally {
      setIsSubmitting(false);
    }
  };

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
          totalAmount={totalAmount}
          customerName={customerName}
          customerPhone={customerPhone}
          autofilledFromAccount={autofilledFromAccount}
          operationCode={operationCode}
          voucherFile={voucherFile}
          voucherDataUrl={voucherDataUrl}
          isSubmitting={isSubmitting}
          errorMessage={errorMessage}
          onChangeCustomerName={setCustomerName}
          onChangeCustomerPhone={setCustomerPhone}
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

      <Suspense fallback={<div className="py-16 text-center text-xs font-bold uppercase tracking-widest text-neutral-400">Cargando checkout...</div>}>
        <CheckoutContent />
      </Suspense>

      <footer className="border-t border-[#e8e8e8] bg-[#fbfbfb] py-8 text-center text-[11px] text-neutral-400">
        © 2026 AMIAS. Todos los derechos reservados. Lima, Perú.
      </footer>
    </div>
  );
}
