'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import { StorefrontShell } from '../../components/layout/StorefrontShell';
import { catalogApi, DeliveryPreferencesPayload, ordersApi } from '../../lib/api';
import { getErrorMessage } from '../../lib/utils/error-message';
import { AUTH_CHANGE_EVENT } from '../../lib/auth/session';
import {
  ActiveOrderData,
  ProfileTabKey,
  UserProfileData,
} from '../../features/profile/types/profile.types';
import { ProfileOrdersSubtab } from '../../features/profile/components/ProfileOrdersSubtab';
import { ProfilePreferencesSubtabs } from '../../features/profile/components/ProfilePreferencesSubtabs';
import { ProfileSidebarNav } from '../../features/profile/components/ProfileSidebarNav';
import {
  DeliveryFormValues,
  EMPTY_DELIVERY_VALUES,
  profileToDeliveryValues,
  validateDeliveryValues,
} from '../../lib/delivery/delivery-policy';

export default function ProfilePage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<ProfileTabKey>('orders');

  const [cuts, setCuts] = useState<{ id: string; name: string; grammageGsm: number }[]>([]);
  const [sizes, setSizes] = useState<
    { id: string; label: string; chestCm: number; lengthCm: number; shoulderCm: number }[]
  >([]);

  const [profile, setProfile] = useState<UserProfileData>({
    id: null,
    customerName: 'Cliente AMIAS',
    alias: '',
    customerPhone: '',
    email: '',
    preferredCut: null,
    preferredSize: null,
    deliveryAddress: '',
    deliveryDistrict: '',
    deliveryReference: '',
  });

  const [activeOrders, setActiveOrders] = useState<ActiveOrderData[]>([]);
  const [completedOrders, setCompletedOrders] = useState<any[]>([]);
  const [cancelledOrders, setCancelledOrders] = useState<ActiveOrderData[]>([]);

  const [selectedCutId, setSelectedCutId] = useState('');
  const [selectedSizeId, setSelectedSizeId] = useState('');
  const [formName, setFormName] = useState('');
  const [formAlias, setFormAlias] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [deliveryForm, setDeliveryForm] = useState<DeliveryFormValues>(EMPTY_DELIVERY_VALUES);
  const [isUpdatingSecurity, setIsUpdatingSecurity] = useState(false);

  const [feedback, setServerFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    const token = localStorage.getItem('access_token');
    if (!token) {
      router.replace('/login');
      return;
    }
    loadMasterDataAndProfile();
  }, [router]);

  const loadMasterDataAndProfile = async () => {
    try {
      const mData = await catalogApi.getMasterData().catch(() => ({ cuts: [], sizes: [] }));
      setCuts(mData.cuts || []);
      setSizes(mData.sizes || []);

      const token = localStorage.getItem('access_token') || '';
      const savedPhone = localStorage.getItem('user_phone') || '';
      const savedEmail = localStorage.getItem('user_email') || '';
      const savedName = localStorage.getItem('user_name') || '';

      const pData = await ordersApi.getMyProfileAndPattern(token);
      if (pData && pData.profile) {
        setProfile({
          ...pData.profile,
          customerName: pData.profile.customerName || savedName || 'Cliente AMIAS',
          alias: pData.profile.alias || '',
          email: pData.profile.email || savedEmail || '',
        });
        const rawActive: ActiveOrderData[] = pData.activeOrders
          ? pData.activeOrders
          : pData.activeOrder
          ? [pData.activeOrder]
          : [];
        setActiveOrders(
          rawActive.filter((o) => o.status !== 'COMPLETED' && o.status !== 'CANCELLED'),
        );
        setCompletedOrders(pData.completedOrdersHistory || []);
        setCancelledOrders(pData.cancelledOrders || []);

        setFormName(pData.profile.customerName || savedName || 'Cliente AMIAS');
        setFormAlias(pData.profile.alias || '');
        setFormPhone(pData.profile.customerPhone || savedPhone || '');
        if (pData.profile.alias !== undefined) localStorage.setItem('user_alias', pData.profile.alias || '');
        if (pData.profile.customerName) localStorage.setItem('user_name', pData.profile.customerName);
        window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
        setDeliveryForm(profileToDeliveryValues(pData.profile));

        if (pData.profile.preferredCut) setSelectedCutId(pData.profile.preferredCut.id);
        if (pData.profile.preferredSize) setSelectedSizeId(pData.profile.preferredSize.id);
      }
    } catch (e) {
      console.error('Error al cargar datos del perfil:', e);
    }
  };

  const handleSavePreferences = async (type: 'sizing' | 'personal' | 'address') => {
    setServerFeedback(null);
    try {
      const token = localStorage.getItem('access_token') || '';

      let bodyPayload: DeliveryPreferencesPayload & {
        customerName?: string;
        alias?: string;
        customerPhone?: string;
        preferredCutId?: string;
        preferredSizeId?: string;
      } = {};
      if (type === 'sizing') {
        bodyPayload = { preferredCutId: selectedCutId, preferredSizeId: selectedSizeId };
      } else if (type === 'personal') {
        bodyPayload = {
          customerName: formName,
          alias: formAlias.trim().slice(0, 16),
          customerPhone: formPhone,
        };
      } else if (type === 'address') {
        const validationErr = validateDeliveryValues(deliveryForm, false);
        if (validationErr) {
          setServerFeedback({ type: 'error', text: validationErr });
          return;
        }
        bodyPayload = { ...deliveryForm };
      }

      await ordersApi.updateMyPreferences(bodyPayload, token);

      setServerFeedback({
        type: 'success',
        text: '¡Preferencias actualizadas correctamente en tu perfil!',
      });

      if (formName) localStorage.setItem('user_name', formName.trim());
      if (type === 'personal') localStorage.setItem('user_alias', formAlias.trim().slice(0, 16));
      if (formPhone !== undefined) localStorage.setItem('user_phone', formPhone.trim());
      window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));

      await loadMasterDataAndProfile();
    } catch (err: unknown) {
      setServerFeedback({
        type: 'error',
        text: getErrorMessage(err, 'Error al actualizar información.'),
      });
    }
  };

  const handleUpdateCredentials = async (payload: {
    currentPassword: string;
    newEmail?: string;
    newPassword?: string;
  }): Promise<boolean> => {
    setServerFeedback(null);
    try {
      setIsUpdatingSecurity(true);
      const token = localStorage.getItem('access_token') || '';
      const res = await ordersApi.updateAccountCredentials(payload, token);
      if (res.accessToken) localStorage.setItem('access_token', res.accessToken);
      if (res.user?.email) localStorage.setItem('user_email', res.user.email);
      setServerFeedback({ type: 'success', text: res.message });
      await loadMasterDataAndProfile();
      return true;
    } catch (err: unknown) {
      setServerFeedback({
        type: 'error',
        text: getErrorMessage(err, 'No se pudieron actualizar las credenciales.'),
      });
      return false;
    } finally {
      setIsUpdatingSecurity(false);
    }
  };

  const currentSelectedSizeObj =
    sizes.find((s) => s.id === selectedSizeId) || profile.preferredSize || sizes[2];

  return (
    <StorefrontShell mainClassName="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 py-6 sm:py-10 space-y-6 sm:space-y-10 flex-1 w-full">
        <div className="border-b border-[#e8e8e8] pb-5 sm:pb-6 flex flex-col items-center text-center sm:flex-row sm:items-end sm:text-left justify-between gap-4">
          <div>
            <span className="text-[11px] font-mono text-neutral-400 uppercase tracking-widest block font-bold">
              PORTAL PRIVADO DEL CLIENTE
            </span>
            <h1 className="text-2xl sm:text-3xl font-bold uppercase tracking-tight text-[#121212] mt-0.5">
              Mi Perfil &amp; Pedidos
            </h1>
            <p className="text-xs text-neutral-500 mt-1">
              Gestiona tus órdenes activas en taller y tus medidas corporales guardadas.
            </p>
          </div>
        </div>

        {feedback && (
          <div
            className={`p-4 border text-xs font-semibold flex items-center gap-2 rounded-2xl ${
              feedback.type === 'success'
                ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                : 'bg-red-50 border-red-300 text-red-800'
            }`}
          >
            {feedback.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            ) : (
              <AlertCircle className="w-4 h-4 text-red-600" />
            )}
            <span>{feedback.text}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <ProfileSidebarNav
            profile={profile}
            activeTab={activeTab}
            activeOrdersCount={activeOrders.length}
            onSelectTab={setActiveTab}
          />

          <section className="lg:col-span-9 space-y-6">
            {activeTab === 'orders' ? (
              <ProfileOrdersSubtab
                activeOrders={activeOrders}
                completedOrders={completedOrders}
                cancelledOrders={cancelledOrders}
                customerName={profile.customerName}
              />
            ) : (
              <ProfilePreferencesSubtabs
                activeTab={activeTab}
                cuts={cuts}
                sizes={sizes}
                selectedCutId={selectedCutId}
                selectedSizeId={selectedSizeId}
                currentSelectedSizeObj={currentSelectedSizeObj}
                currentEmail={profile.email}
                isUpdatingSecurity={isUpdatingSecurity}
                formName={formName}
                formAlias={formAlias}
                formPhone={formPhone}
                deliveryForm={deliveryForm}
                onChangeCutId={setSelectedCutId}
                onChangeSizeId={setSelectedSizeId}
                onChangeName={setFormName}
                onChangeAlias={setFormAlias}
                onChangePhone={setFormPhone}
                onChangeDeliveryForm={setDeliveryForm}
                onSavePreferences={handleSavePreferences}
                onUpdateCredentials={handleUpdateCredentials}
              />
            )}
          </section>
        </div>
    </StorefrontShell>
  );
}
