'use client';

import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  KeyRound,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import { authApi } from '../../../lib/api';
import { getErrorMessage } from '../../../lib/utils/error-message';
import { BackupCodesBox, TwoFactorQrEnrollForm } from './TwoFactorEnrollSection';

interface TwoFactorSetupCardProps {
  token?: string;
}

export const TwoFactorSetupCard: React.FC<TwoFactorSetupCardProps> = ({ token }) => {
  const [loadingStatus, setLoadingStatus] = useState(true);
  const [enabled, setEnabled] = useState(false);
  const [backupRemaining, setBackupRemaining] = useState(0);

  const [setupData, setSetupData] = useState<{ secret: string; qrCodeDataUrl: string } | null>(null);
  const [verifyCode, setVerifyCode] = useState('');
  const [backupCodes, setBackupCodes] = useState<string[] | null>(null);

  const [showDisableForm, setShowDisableForm] = useState(false);
  const [disablePassword, setDisablePassword] = useState('');
  const [disableCode, setDisableCode] = useState('');

  const [busy, setBusy] = useState(false);
  const [copiedText, setCopiedText] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const resolveToken = () =>
    token || (typeof window !== 'undefined' ? localStorage.getItem('access_token') || '' : '');

  useEffect(() => {
    let active = true;
    const load = async () => {
      const activeToken = resolveToken();
      if (!activeToken) {
        if (active) setLoadingStatus(false);
        return;
      }
      try {
        const res = await authApi.getTwoFactorStatus(activeToken);
        if (active) {
          setEnabled(res.enabled);
          setBackupRemaining(res.backupCodesRemaining || 0);
        }
      } catch {
        // Ignore initial fetch error
      } finally {
        if (active) setLoadingStatus(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [token]);

  const handleCopy = (value: string) => {
    navigator.clipboard.writeText(value);
    setCopiedText(true);
    setTimeout(() => setCopiedText(false), 2000);
  };

  const handleStartSetup = async () => {
    setFeedback(null);
    setBackupCodes(null);
    try {
      setBusy(true);
      const data = await authApi.beginTwoFactorSetup(resolveToken());
      setSetupData(data);
    } catch (err: unknown) {
      setFeedback({ type: 'error', text: getErrorMessage(err, 'No se pudo generar el QR.') });
    } finally {
      setBusy(false);
    }
  };

  const handleConfirmEnable = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    try {
      setBusy(true);
      const res = await authApi.enableTwoFactor(verifyCode.trim(), resolveToken());
      setEnabled(true);
      setBackupCodes(res.backupCodes);
      setBackupRemaining(res.backupCodes.length);
      setSetupData(null);
      setVerifyCode('');
      setFeedback({ type: 'success', text: res.message });
    } catch (err: unknown) {
      setFeedback({ type: 'error', text: getErrorMessage(err, 'Código inválido.') });
    } finally {
      setBusy(false);
    }
  };

  const handleDisable = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    try {
      setBusy(true);
      const res = await authApi.disableTwoFactor(
        disablePassword,
        disableCode.trim(),
        resolveToken(),
      );
      setEnabled(false);
      setBackupRemaining(0);
      setBackupCodes(null);
      setShowDisableForm(false);
      setDisablePassword('');
      setDisableCode('');
      setFeedback({ type: 'success', text: res.message });
    } catch (err: unknown) {
      setFeedback({ type: 'error', text: getErrorMessage(err, 'No se pudo desactivar el 2FA.') });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="border border-[#e8e8e8] p-6 lg:p-8 bg-white rounded-3xl space-y-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#f0f0f0] pb-4">
        <div className="space-y-1">
          <span className="text-[10px] font-mono uppercase tracking-[0.16em] text-[#9A7634] font-semibold block">
            Autenticación Multifactor (TOTP)
          </span>
          <h3 className="font-display text-lg font-semibold text-[#121212]">
            Doble Autenticación (2FA)
          </h3>
          <p className="text-xs text-neutral-500 max-w-lg leading-relaxed">
            Protege tu cuenta solicitando un código temporal de 6 dígitos (Google Authenticator o Authy) al iniciar sesión.
          </p>
        </div>

        {!loadingStatus && (
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap border ${
              enabled
                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                : 'bg-[#fafafa] text-neutral-600 border-[#e5e5e5]'
            }`}
          >
            {enabled ? (
              <>
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                <span>2FA Activo</span>
              </>
            ) : (
              <>
                <ShieldAlert className="w-3.5 h-3.5 text-neutral-500" />
                <span>Desactivado</span>
              </>
            )}
          </span>
        )}
      </div>

      {feedback && (
        <div
          className={`p-3.5 rounded-xl border text-xs font-semibold flex items-center gap-2 ${
            feedback.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-red-50 border-red-200 text-red-800'
          }`}
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{feedback.text}</span>
        </div>
      )}

      {backupCodes && (
        <BackupCodesBox backupCodes={backupCodes} copiedText={copiedText} onCopy={handleCopy} />
      )}

      {!enabled && !setupData && (
        <button
          type="button"
          disabled={busy || loadingStatus}
          onClick={handleStartSetup}
          className="h-11 px-6 rounded-full bg-[#121212] hover:bg-[#262626] text-white text-xs font-semibold inline-flex items-center gap-2 cursor-pointer transition disabled:opacity-50"
        >
          <Smartphone className="w-4 h-4 text-[#E6C987]" />
          <span>{busy ? 'Generando QR...' : 'Configurar Doble Autenticación'}</span>
        </button>
      )}

      {setupData && (
        <TwoFactorQrEnrollForm
          setupData={setupData}
          verifyCode={verifyCode}
          copiedText={copiedText}
          busy={busy}
          onChangeVerifyCode={setVerifyCode}
          onCopySecret={handleCopy}
          onCancel={() => {
            setSetupData(null);
            setVerifyCode('');
          }}
          onSubmit={handleConfirmEnable}
        />
      )}

      {enabled && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-neutral-600">
            <span className="inline-flex items-center gap-1.5">
              <KeyRound className="w-3.5 h-3.5 text-[#9A7634]" />
              Códigos de respaldo disponibles:{' '}
              <strong className="text-[#121212]">{backupRemaining}</strong>
            </span>

            {!showDisableForm && (
              <button
                type="button"
                onClick={() => setShowDisableForm(true)}
                className="text-xs font-semibold text-red-700 hover:underline cursor-pointer"
              >
                Desactivar 2FA
              </button>
            )}
          </div>

          {showDisableForm && (
            <form
              onSubmit={handleDisable}
              className="p-4 rounded-2xl border border-red-200 bg-red-50/50 space-y-3 text-xs"
            >
              <p className="text-red-900 font-medium">
                Por seguridad, confirma tu contraseña actual y un código 2FA para desactivar la doble autenticación.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="password"
                  required
                  value={disablePassword}
                  onChange={(e) => setDisablePassword(e.target.value)}
                  placeholder="Contraseña actual *"
                  className="px-3.5 py-2.5 bg-white border border-[#d4d4d4] rounded-xl focus:outline-none focus:border-[#121212]"
                />
                <input
                  type="text"
                  required
                  value={disableCode}
                  onChange={(e) => setDisableCode(e.target.value)}
                  placeholder="Código 2FA (6 dígitos) *"
                  className="px-3.5 py-2.5 bg-white border border-[#d4d4d4] rounded-xl font-mono focus:outline-none focus:border-[#121212]"
                />
              </div>
              <div className="flex items-center gap-2.5 justify-end">
                <button
                  type="button"
                  onClick={() => setShowDisableForm(false)}
                  className="h-9 px-4 rounded-full border border-[#d4d4d4] bg-white text-xs font-semibold text-[#121212] cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="h-9 px-4 rounded-full bg-red-600 hover:bg-red-700 text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
                >
                  {busy ? 'Desactivando...' : 'Confirmar desactivación'}
                </button>
              </div>
            </form>
          )}
        </div>
      )}
    </div>
  );
};
