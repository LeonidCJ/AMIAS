'use client';

import React, { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { generateWhatsAppOrderLink } from '../../../lib/utils/whatsapp-link';
import { rotateImageDataUrl } from '../../../lib/utils/rotate-image';
import { useStoreWhatsAppNumber } from '../../../lib/utils/store-contact';
import { ordersApi, paymentsApi } from '../../../lib/api';
import { useCart } from '../../cart/context/CartContext';
import { CartItem, ConfirmedOrderSummary } from '../types/checkout.types';
import {
  DeliveryFormValues,
  EMPTY_DELIVERY_VALUES,
  getShippingFee,
  profileToDeliveryValues,
  validateDeliveryValues,
} from '../../../lib/delivery/delivery-policy';

export function useCheckoutPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const storeWhatsapp = useStoreWhatsAppNumber();
  const { items: storedCartItems, hydrated: cartHydrated, updateQuantity, removeItem, clearCart } =
    useCart();
  const [directItems, setDirectItems] = useState<CartItem[]>([]);
  const [isDirectMode, setIsDirectMode] = useState(false);
  const [loadingItems, setLoadingItems] = useState(true);

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [deliveryForm, setDeliveryForm] = useState<DeliveryFormValues>(EMPTY_DELIVERY_VALUES);
  const [autofilledFromAccount, setAutofilledFromAccount] = useState(false);
  const [operationCode, setOperationCode] = useState('');
  const [voucherFile, setVoucherFile] = useState<File | null>(null);
  const [voucherDataUrl, setVoucherDataUrl] = useState('');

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
        setDeliveryForm(profileToDeliveryValues(data.profile));
        if (pName || pPhone) setAutofilledFromAccount(true);
      })
      .catch(() => {
        /* Conserva valores locales si la sesión aún no tiene historial en servidor */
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
    const cutName = searchParams.get('cutName') || undefined;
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
        } catch {
          /* ignore storage read errors */
        }
      }
      setIsDirectMode(true);
      setDirectItems([
        draftItem && draftItem.isCustomDtf
          ? { ...draftItem, quantity: qty, sizeId: sId || draftItem.sizeId }
          : {
              productId: pId || '',
              productName: pName,
              sizeId: sId || 'size-l',
              sizeLabel: sLabel || 'L',
              quantity: qty,
              unitPrice: price ? parseFloat(price) : 55.0,
              isCustomDtf: customMode,
              cutId,
              cutName,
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
  const subtotalAmount = cartItems.reduce((acc, item) => acc + item.unitPrice * item.quantity, 0);
  const shippingCost = cartItems.length > 0 ? getShippingFee(deliveryForm.deliveryMode) : 0;
  const totalAmount = subtotalAmount + shippingCost;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;
    if (selectedFile.size > 10 * 1024 * 1024) {
      setErrorMessage('El comprobante no debe superar los 10 MB.');
      return;
    }
    setErrorMessage(null);
    setVoucherFile(selectedFile);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setVoucherDataUrl(reader.result);
    };
    reader.readAsDataURL(selectedFile);
  };

  const handleRotateVoucher = async (deltaDegrees: 90 | -90) => {
    if (!voucherDataUrl || !voucherDataUrl.startsWith('data:image/')) return;
    try {
      const { dataUrl, file } = await rotateImageDataUrl(voucherDataUrl, deltaDegrees, voucherFile?.name || 'voucher.jpg', voucherFile?.type || 'image/jpeg');
      setVoucherDataUrl(dataUrl);
      setVoucherFile(file);
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : 'No se pudo rotar la imagen del voucher.');
    }
  };

  const handleSubmitCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!customerName.trim() || !customerPhone.trim()) {
      setErrorMessage('Debes ingresar tu Nombre y Teléfono de contacto.');
      return;
    }
    const deliveryErr = validateDeliveryValues(deliveryForm, true);
    if (deliveryErr) {
      setErrorMessage(deliveryErr);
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
          ...deliveryForm,
          items: cartItems.map((i) => ({
            ...(i.productId ? { productId: i.productId } : {}),
            sizeId: i.sizeId,
            quantity: i.quantity,
            ...(i.colorId ? { colorId: i.colorId } : {}),
            ...(i.cutId ? { cutId: i.cutId } : {}),
            ...(i.customArtUrl ? { customArtUrl: i.customArtUrl } : {}),
            ...(i.customPlacement ? { customPlacement: i.customPlacement } : {}),
            ...(i.isCustomDtf ? { isCustomDtf: true, zoneId: i.zoneId } : {}),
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
          /* ignore storage quota errors */
        }
      }

      const waLink = generateWhatsAppOrderLink({
        orderNumber: createdOrder!.orderNumber,
        customerName: createdOrder!.customerName,
        totalAmount: createdOrder!.totalAmount,
        operationCode: operationCode.trim(),
        items: cartItems,
        storePhoneNumber: storeWhatsapp,
      });

      localStorage.setItem('user_name', customerName.trim());
      localStorage.setItem('user_phone', customerPhone.trim());

      setPendingCreatedOrder(null);
      try {
        sessionStorage.removeItem('amias_direct_checkout_item');
      } catch {
        /* ignore */
      }
      if (!isDirectMode) clearCart();

      const deliverySummary =
        deliveryForm.deliveryMode === 'SHALOM'
          ? `${deliveryForm.shalomAgencyAddress} (${deliveryForm.recipientFullName} · DNI ${deliveryForm.recipientDni})`
          : `${deliveryForm.deliveryDistrict} — ${deliveryForm.deliveryAddress}`;

      setSuccessOrder({
        orderNumber: createdOrder!.orderNumber,
        customerName: createdOrder!.customerName,
        customerPhone: customerPhone.trim(),
        operationCode: operationCode.trim(),
        totalAmount: createdOrder!.totalAmount,
        shippingCost,
        deliveryMode: deliveryForm.deliveryMode,
        deliveryDestination: deliverySummary,
        items: cartItems,
        waLink,
      });
    } catch (err: any) {
      setErrorMessage(err.message || 'Error inesperado durante el checkout.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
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
  };
}
