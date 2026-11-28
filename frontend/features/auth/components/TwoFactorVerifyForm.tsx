import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, KeyRound, ShieldCheck } from 'lucide-react';

interface TwoFactorVerifyFormProps {
  email: string;
  isSubmitting: boolean;
  onVerify: (code: string) => void;
  onCancel: () => void;
}

export const TwoFactorVerifyForm: React.FC<TwoFactorVerifyFormProps> = ({
  email,
  isSubmitting,
  onVerify,
  onCancel,
}) => {
  const [code, setCode] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;
    onVerify(code.trim());
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5 border border-[#e8e8e8] p-8 rounded-3xl bg-white shadow-sm"
    >
      <div className="space-y-2 text-center pb-1">
        <div className="w-11 h-11 rounded-full bg-[#121212] text-[#E6C987] flex items-center justify-center mx-auto">
          <ShieldCheck className="w-5 h-5" />
        </div>
        <h2 className="font-display text-lg font-semibold tracking-tight text-[#121212]">
          Verificación en Dos Pasos
        </h2>
        <p className="text-xs text-neutral-500 max-w-xs mx-auto leading-relaxed">
          Ingresa el código de 6 dígitos de tu aplicación autenticadora para{' '}
          <strong className="text-[#121212]">{email}</strong>.
        </p>
      </div>

      <div className="space-y-1.5">
        <label className="text-[11px] uppercase tracking-wider font-semibold text-neutral-700 flex items-center gap-1.5">
          <KeyRound className="w-3.5 h-3.5 text-[#9A7634]" />
          Código 2FA o de respaldo *
        </label>
        <input
          type="text"
          required
          autoFocus
          autoComplete="one-time-code"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="000000 o XXXX-XXXX"
          className="w-full px-4 py-3.5 border border-[#cccccc] text-center text-base font-mono font-bold tracking-[0.25em] focus:outline-none focus:border-[#C9A45C] rounded-xl"
        />
        <span className="text-[11px] text-neutral-400 block text-center">
          Compatible con Google Authenticator, Authy o códigos de respaldo de un solo uso.
        </span>
      </div>

      <button
        type="submit"
        disabled={isSubmitting || code.trim().length < 6}
        className="btn-dawn-primary w-full py-4 text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-2 transition active:scale-95 disabled:opacity-50 cursor-pointer"
      >
        <span>{isSubmitting ? 'Validando código...' : 'Confirmar Acceso'}</span>
        <ArrowRight className="w-4 h-4" />
      </button>

      <button
        type="button"
        onClick={onCancel}
        className="w-full py-2.5 text-xs font-semibold text-neutral-500 hover:text-[#121212] inline-flex items-center justify-center gap-1.5 cursor-pointer transition"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Usar otra cuenta</span>
      </button>
    </form>
  );
};
