import React from 'react';
import { Copy } from 'lucide-react';

interface BackupCodesBoxProps {
  backupCodes: string[];
  copiedText: boolean;
  onCopy: (text: string) => void;
}

export const BackupCodesBox: React.FC<BackupCodesBoxProps> = ({
  backupCodes,
  copiedText,
  onCopy,
}) => {
  return (
    <div className="p-5 bg-[#fafafa] border border-[#C9A45C]/50 rounded-2xl space-y-3">
      <div className="flex items-center justify-between gap-2">
        <strong className="text-xs font-bold text-[#121212] uppercase tracking-wider">
          Códigos de respaldo de un solo uso
        </strong>
        <button
          type="button"
          onClick={() => onCopy(backupCodes.join('\n'))}
          className="text-[11px] font-semibold text-[#9A7634] hover:text-[#121212] inline-flex items-center gap-1 cursor-pointer"
        >
          <Copy className="w-3.5 h-3.5" />
          <span>{copiedText ? 'Copiados' : 'Copiar todos'}</span>
        </button>
      </div>
      <p className="text-[11px] text-neutral-600">
        Guarda estos códigos en un lugar seguro. Te permitirán ingresar si cambias de teléfono (cada código funciona una sola vez).
      </p>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
        {backupCodes.map((c) => (
          <div
            key={c}
            className="bg-white border border-[#e5e5e5] rounded-xl py-2 text-center font-mono text-xs font-bold text-[#121212]"
          >
            {c}
          </div>
        ))}
      </div>
    </div>
  );
};

interface TwoFactorQrEnrollFormProps {
  setupData: { secret: string; qrCodeDataUrl: string };
  verifyCode: string;
  copiedText: boolean;
  busy: boolean;
  onChangeVerifyCode: (val: string) => void;
  onCopySecret: (secret: string) => void;
  onCancel: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

export const TwoFactorQrEnrollForm: React.FC<TwoFactorQrEnrollFormProps> = ({
  setupData,
  verifyCode,
  copiedText,
  busy,
  onChangeVerifyCode,
  onCopySecret,
  onCancel,
  onSubmit,
}) => {
  return (
    <form
      onSubmit={onSubmit}
      className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-center bg-[#fafafa] border border-[#e5e5e5] rounded-2xl p-5"
    >
      <div className="sm:col-span-5 flex flex-col items-center space-y-2">
        <div className="bg-white p-2.5 rounded-2xl border border-[#e5e5e5]">
          <img src={setupData.qrCodeDataUrl} alt="Código QR 2FA" className="w-40 h-40" />
        </div>
        <button
          type="button"
          onClick={() => onCopySecret(setupData.secret)}
          className="text-[11px] font-mono text-neutral-600 hover:text-[#121212] inline-flex items-center gap-1 cursor-pointer"
        >
          <Copy className="w-3 h-3" />
          <span>{copiedText ? 'Clave copiada' : `Clave: ${setupData.secret.slice(0, 10)}...`}</span>
        </button>
      </div>

      <div className="sm:col-span-7 space-y-3 text-xs">
        <p className="text-neutral-700 leading-relaxed">
          1. Escanea el código QR con <strong>Google Authenticator</strong> o <strong>Authy</strong>.
          <br />
          2. Ingresa el código de 6 dígitos generado para activar la protección.
        </p>
        <input
          type="text"
          required
          inputMode="numeric"
          value={verifyCode}
          onChange={(e) => onChangeVerifyCode(e.target.value)}
          placeholder="000000"
          className="w-full px-4 py-3 bg-white border border-[#cccccc] rounded-xl font-mono text-center text-base font-bold tracking-[0.25em] focus:outline-none focus:border-[#121212]"
        />
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            className="h-10 rounded-full border border-[#d4d4d4] bg-white hover:bg-neutral-100 text-xs font-semibold text-[#121212] cursor-pointer"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={busy}
            className="h-10 rounded-full bg-[#121212] hover:bg-[#262626] text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
          >
            {busy ? 'Activando...' : 'Activar 2FA'}
          </button>
        </div>
      </div>
    </form>
  );
};
