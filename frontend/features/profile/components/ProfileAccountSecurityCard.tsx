import React, { useEffect, useState } from 'react';
import { AlertCircle, KeyRound, Lock, Mail, Phone, ShieldCheck } from 'lucide-react';
import { PasswordField } from '../../../components/ui/PasswordField';
import {
  getPasswordConfirmStatus,
  validateConfirmedPassword,
} from '../../../lib/auth/passwordValidation';

export interface ProfileAccountSecurityCardProps {
  currentEmail: string;
  currentPhone?: string;
  showPhoneField?: boolean;
  isUpdating: boolean;
  onUpdateCredentials: (payload: {
    currentPassword: string;
    newEmail?: string;
    newPhone?: string;
    newPassword?: string;
  }) => Promise<boolean>;
}

export const ProfileAccountSecurityCard: React.FC<ProfileAccountSecurityCardProps> = ({
  currentEmail,
  currentPhone = '',
  showPhoneField = false,
  isUpdating,
  onUpdateCredentials,
}) => {
  const [newEmail, setNewEmail] = useState(currentEmail);
  const [newPhone, setNewPhone] = useState(currentPhone);
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    setNewEmail(currentEmail);
  }, [currentEmail]);

  useEffect(() => {
    setNewPhone(currentPhone);
  }, [currentPhone]);

  const confirmStatus = getPasswordConfirmStatus(newPassword, confirmNewPassword);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    const cleanedEmail = newEmail.trim();
    const cleanedPhone = newPhone.trim();
    const emailChanged = cleanedEmail && cleanedEmail.toLowerCase() !== currentEmail.toLowerCase();
    const phoneChanged = showPhoneField && cleanedPhone !== (currentPhone || '').trim();
    const passwordErr = validateConfirmedPassword(newPassword, confirmNewPassword, false);
    if (passwordErr) {
      setValidationError(passwordErr);
      return;
    }

    if (phoneChanged) {
      const digits = cleanedPhone.replace(/\D/g, '');
      const localDigits = digits.startsWith('51') && digits.length === 11 ? digits.slice(2) : digits;
      if (!/^\d{9,15}$/.test(localDigits)) {
        setValidationError('Ingresa un número celular válido (entre 9 y 15 dígitos, ej. 987654321).');
        return;
      }
    }

    if (!emailChanged && !phoneChanged && !newPassword.trim()) {
      setValidationError(
        showPhoneField
          ? 'Modifica tu correo, celular o ingresa una nueva contraseña para guardar cambios.'
          : 'Modifica tu correo o ingresa una nueva contraseña para guardar cambios.',
      );
      return;
    }

    const ok = await onUpdateCredentials({
      currentPassword,
      ...(emailChanged ? { newEmail: cleanedEmail } : {}),
      ...(phoneChanged ? { newPhone: cleanedPhone } : {}),
      ...(newPassword.trim() ? { newPassword: newPassword.trim() } : {}),
    });
    if (ok) {
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="border border-[#e8e8e8] p-6 lg:p-8 bg-white rounded-3xl space-y-5 shadow-sm"
    >
      <div className="border-b border-[#f0f0f0] pb-4 space-y-1">
        <span className="text-[10px] font-mono uppercase tracking-widest text-[#9A7634] font-bold inline-flex items-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>PROTECCIÓN DE CUENTA</span>
        </span>
        <h2 className="font-display text-lg sm:text-xl font-semibold text-[#121212]">
          {showPhoneField ? 'Correo, Teléfono y Contraseña' : 'Correo y Contraseña'}
        </h2>
        <p className="text-xs text-neutral-500">
          Confirma tu contraseña actual para guardar cambios en tu{' '}
          {showPhoneField ? 'correo, número de contacto o clave.' : 'correo o clave.'}
        </p>
      </div>

      {validationError && (
        <div className="p-3 rounded-2xl border border-red-300 bg-red-50 text-red-900 text-xs font-semibold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
          <span>{validationError}</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-sans items-start">
        <div className="space-y-1.5">
          <label className="text-[11px] uppercase tracking-wider font-semibold text-neutral-700 flex items-center gap-1.5">
            <Mail className="w-3.5 h-3.5 text-[#9A7634]" />
            <span>Correo Electrónico</span>
          </label>
          <input
            type="email"
            required
            autoComplete="email"
            value={newEmail}
            onChange={(e) => {
              setNewEmail(e.target.value);
              setValidationError(null);
            }}
            className="w-full h-11 px-3.5 border border-[#cccccc] text-xs focus:outline-none focus:border-[#C9A45C] rounded-xl"
          />
        </div>

        {showPhoneField && (
          <div className="space-y-1.5">
            <label className="text-[11px] uppercase tracking-wider font-semibold text-neutral-700 flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5 text-[#9A7634]" />
              <span>Teléfono / Celular</span>
            </label>
            <input
              type="tel"
              autoComplete="tel"
              value={newPhone}
              onChange={(e) => {
                setNewPhone(e.target.value);
                setValidationError(null);
              }}
              placeholder="Ej. 987654321"
              className="w-full h-11 px-3.5 border border-[#cccccc] text-xs font-mono focus:outline-none focus:border-[#C9A45C] rounded-xl"
            />
          </div>
        )}

        <PasswordField
          label="Contraseña Actual *"
          required
          autoComplete="current-password"
          value={currentPassword}
          onChange={(val) => {
            setCurrentPassword(val);
            setValidationError(null);
          }}
          placeholder="Ingresa tu clave actual"
          icon={<Lock className="w-3.5 h-3.5 text-[#9A7634]" />}
        />

        <PasswordField
          label="Nueva Contraseña (Opcional)"
          minLength={6}
          autoComplete="new-password"
          value={newPassword}
          onChange={(val) => {
            setNewPassword(val);
            setValidationError(null);
          }}
          placeholder="Mínimo 6 caracteres"
          icon={<KeyRound className="w-3.5 h-3.5 text-[#9A7634]" />}
        />

        <PasswordField
          label="Repetir Nueva Contraseña"
          required={newPassword.length > 0}
          minLength={6}
          autoComplete="new-password"
          value={confirmNewPassword}
          onChange={(val) => {
            setConfirmNewPassword(val);
            setValidationError(null);
          }}
          placeholder="Repite la nueva clave"
          icon={<KeyRound className="w-3.5 h-3.5 text-[#9A7634]" />}
          feedback={confirmStatus.inlineFeedback}
        />

        <div className="sm:col-span-2 pt-1">
          <button
            type="submit"
            disabled={isUpdating || confirmStatus.hasMismatch}
            className="btn-dawn-primary w-full sm:w-auto sm:min-w-[240px] h-11 px-6 text-xs font-bold uppercase tracking-wider inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <span>{isUpdating ? 'Validando...' : 'Actualizar Credenciales'}</span>
          </button>
        </div>
      </div>
    </form>
  );
};
