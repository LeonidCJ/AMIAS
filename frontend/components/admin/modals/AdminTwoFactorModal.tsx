'use client';

import React, { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, KeyRound, Lock, X } from 'lucide-react';
import { TwoFactorSetupCard } from '../../../features/auth/components/TwoFactorSetupCard';
import { ProfileAccountSecurityCard } from '../../../features/profile/components/ProfileAccountSecurityCard';
import { ordersApi } from '../../../lib/api';
import { AUTH_CHANGE_EVENT } from '../../../lib/auth/session';
import { loadStoreSupportContact } from '../../../lib/utils/store-contact';

export type SecurityModalTab = 'credentials' | '2fa';

interface AdminTwoFactorModalProps {
  authToken: string;
  initialTab?: SecurityModalTab;
  onClose: () => void;
  onCredentialsUpdated?: (message: string) => void;
}

export const AdminTwoFactorModal: React.FC<AdminTwoFactorModalProps> = ({
  authToken,
  initialTab = '2fa',
  onClose,
  onCredentialsUpdated,
}) => {
  const [tab, setTab] = useState<SecurityModalTab>(initialTab);
  const [activeToken, setActiveToken] = useState(authToken);
  const [currentEmail, setCurrentEmail] = useState('');
  const [currentPhone, setCurrentPhone] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);
  const [localMsg, setLocalMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    setActiveToken(authToken);
  }, [authToken]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setCurrentEmail(localStorage.getItem('user_email') || '');
      setCurrentPhone(localStorage.getItem('user_phone') || '');
    }
    const token = authToken || (typeof window !== 'undefined' ? localStorage.getItem('access_token') || '' : '');
    if (!token) return;
    ordersApi
      .getMyProfileAndPattern(token)
      .then((res) => {
        if (res?.profile?.email) {
          setCurrentEmail(res.profile.email);
          localStorage.setItem('user_email', res.profile.email);
        }
        if (res?.profile?.customerPhone !== undefined) {
          const phone = res.profile.customerPhone || '';
          setCurrentPhone(phone);
          localStorage.setItem('user_phone', phone);
        }
      })
      .catch(() => {});
  }, [authToken]);

  const handleUpdateCredentials = async (payload: {
    currentPassword: string;
    newEmail?: string;
    newPhone?: string;
    newPassword?: string;
  }): Promise<boolean> => {
    setLocalMsg(null);
    try {
      setIsUpdating(true);
      const token = activeToken || (typeof window !== 'undefined' ? localStorage.getItem('access_token') || '' : '');
      const res = await ordersApi.updateAccountCredentials(payload, token);
      if (res.accessToken) {
        localStorage.setItem('access_token', res.accessToken);
        setActiveToken(res.accessToken);
      }
      if (res.user?.email) {
        localStorage.setItem('user_email', res.user.email);
        setCurrentEmail(res.user.email);
      }
      if (res.user?.customerPhone !== undefined) {
        const savedPhone = res.user.customerPhone || '';
        localStorage.setItem('user_phone', savedPhone);
        setCurrentPhone(savedPhone);
        if (res.user?.role === 'ADMIN') {
          loadStoreSupportContact(true);
        }
      }
      window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
      setLocalMsg({ type: 'success', text: res.message || 'Credenciales actualizadas correctamente.' });
      onCredentialsUpdated?.(res.message || 'Credenciales actualizadas correctamente.');
      return true;
    } catch (err: any) {
      setLocalMsg({ type: 'error', text: err.message || 'No se pudieron actualizar las credenciales.' });
      return false;
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-[2px] z-50 flex items-center justify-center p-4 font-sans overflow-y-auto">
      <div className="relative w-full max-w-2xl space-y-3 my-auto">
        <div className="bg-white border border-[#e5e5e5] rounded-2xl p-2 flex items-center justify-between gap-2 shadow-lg">
          <div className="grid grid-cols-2 gap-1.5 flex-1">
            <button
              type="button"
              onClick={() => {
                setTab('credentials');
                setLocalMsg(null);
              }}
              className={`h-9 px-3 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 transition cursor-pointer ${
                tab === 'credentials'
                  ? 'bg-[#121212] text-white'
                  : 'text-neutral-600 hover:bg-neutral-100 hover:text-[#121212]'
              }`}
            >
              <KeyRound className="w-3.5 h-3.5 text-[#E6C987]" />
              <span>Cuenta, Teléfono y Clave</span>
            </button>
            <button
              type="button"
              onClick={() => setTab('2fa')}
              className={`h-9 px-3 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 transition cursor-pointer ${
                tab === '2fa'
                  ? 'bg-[#121212] text-white'
                  : 'text-neutral-600 hover:bg-neutral-100 hover:text-[#121212]'
              }`}
            >
              <Lock className="w-3.5 h-3.5 text-[#E6C987]" />
              <span>Seguridad 2FA</span>
            </button>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar configuración de cuenta"
            className="w-9 h-9 rounded-xl flex items-center justify-center text-neutral-500 hover:text-[#121212] hover:bg-neutral-100 cursor-pointer transition shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {tab === 'credentials' ? (
          <div className="space-y-3">
            {localMsg && (
              <div
                className={`p-3.5 rounded-2xl border text-xs font-semibold flex items-center gap-2 ${
                  localMsg.type === 'success'
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                    : 'bg-red-50 border-red-300 text-red-900'
                }`}
              >
                {localMsg.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                )}
                <span>{localMsg.text}</span>
              </div>
            )}
            <ProfileAccountSecurityCard
              currentEmail={currentEmail}
              currentPhone={currentPhone}
              showPhoneField
              isUpdating={isUpdating}
              onUpdateCredentials={handleUpdateCredentials}
            />
          </div>
        ) : (
          <TwoFactorSetupCard token={activeToken} />
        )}
      </div>
    </div>
  );
};
