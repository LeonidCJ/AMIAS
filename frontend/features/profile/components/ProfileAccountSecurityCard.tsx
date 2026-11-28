import React, { useEffect, useState } from 'react';
import { KeyRound, Lock, Mail, ShieldCheck } from 'lucide-react';

export interface ProfileAccountSecurityCardProps {
  currentEmail: string;
  isUpdating: boolean;
  onUpdateCredentials: (payload: {
    currentPassword: string;
    newEmail?: string;
    newPassword?: string;
  }) => Promise<boolean>;
}

export const ProfileAccountSecurityCard: React.FC<ProfileAccountSecurityCardProps> = ({
  currentEmail,
  isUpdating,
  onUpdateCredentials,
}) => {
  const [newEmail, setNewEmail] = useState(currentEmail);
  const [newPassword, setNewPassword] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');

  useEffect(() => {
    setNewEmail(currentEmail);
  }, [currentEmail]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedEmail = newEmail.trim();
    const emailChanged = cleanedEmail && cleanedEmail.toLowerCase() !== currentEmail.toLowerCase();
    const ok = await onUpdateCredentials({
      currentPassword,
      ...(emailChanged ? { newEmail: cleanedEmail } : {}),
      ...(newPassword.trim() ? { newPassword: newPassword.trim() } : {}),
    });
    if (ok) {
      setCurrentPassword('');
      setNewPassword('');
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
          Correo y Contraseña
        </h2>
        <p className="text-xs text-neutral-500">
          Confirma tu contraseña actual para guardar cambios en tu correo o clave.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-sans items-end">
        <div className="space-y-1">
          <label className="text-[11px] uppercase tracking-wider font-semibold text-neutral-700 flex items-center gap-1.5">
            <Mail className="w-3.5 h-3.5 text-[#9A7634]" />
            <span>Correo Electrónico</span>
          </label>
          <input
            type="email"
            required
            value={newEmail}
            onChange={(e) => setNewEmail(e.target.value)}
            className="w-full h-11 px-3.5 border border-[#cccccc] text-xs focus:outline-none focus:border-[#C9A45C] rounded-xl"
          />
        </div>

        <div className="space-y-1">
          <label className="text-[11px] uppercase tracking-wider font-semibold text-neutral-700 flex items-center gap-1.5">
            <KeyRound className="w-3.5 h-3.5 text-[#9A7634]" />
            <span>Nueva Contraseña (Opcional)</span>
          </label>
          <input
            type="password"
            minLength={6}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="Mínimo 6 caracteres"
            className="w-full h-11 px-3.5 border border-[#cccccc] text-xs focus:outline-none focus:border-[#C9A45C] rounded-xl"
          />
        </div>

        <div className="space-y-1">
          <label className="text-[11px] uppercase tracking-wider font-semibold text-neutral-700 flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 text-[#9A7634]" />
            <span>Contraseña Actual *</span>
          </label>
          <input
            type="password"
            required
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            placeholder="Ingresa tu clave actual"
            className="w-full h-11 px-3.5 border border-[#cccccc] text-xs focus:outline-none focus:border-[#C9A45C] rounded-xl"
          />
        </div>

        <button
          type="submit"
          disabled={isUpdating}
          className="btn-dawn-primary w-full h-11 px-5 text-xs font-bold uppercase tracking-wider inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
        >
          <span>{isUpdating ? 'Validando...' : 'Actualizar Credenciales'}</span>
        </button>
      </div>
    </form>
  );
};
