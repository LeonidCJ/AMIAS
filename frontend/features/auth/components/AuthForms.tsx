import React from 'react';
import { Lock, Mail, ArrowRight, User as UserIcon, Phone } from 'lucide-react';

interface LoginFormProps {
  email: string;
  password: string;
  isSubmitting: boolean;
  onChangeEmail: (val: string) => void;
  onChangePassword: (val: string) => void;
  onSubmit: (e: React.FormEvent) => void;
}

export const LoginForm: React.FC<LoginFormProps> = ({
  email,
  password,
  isSubmitting,
  onChangeEmail,
  onChangePassword,
  onSubmit,
}) => {
  return (
    <form
      onSubmit={onSubmit}
      className="space-y-5 border border-[#e8e8e8] p-8 rounded-3xl bg-white shadow-sm"
    >
      <div className="space-y-1 text-center pb-1">
        <h2 className="font-display text-lg font-semibold tracking-tight text-[#121212]">
          Iniciar Sesión
        </h2>
        <p className="text-xs text-neutral-500 max-w-xs mx-auto">
          Ingresa con tu correo y contraseña para acceder a tu cuenta.
        </p>
      </div>

      <div className="space-y-1.5">
        <label className="text-[11px] uppercase tracking-wider font-semibold text-neutral-700 flex items-center gap-1.5">
          <Mail className="w-3.5 h-3.5 text-[#9A7634]" />
          Correo Electrónico *
        </label>
        <input
          type="email"
          required
          value={email}
          onChange={(e) => onChangeEmail(e.target.value)}
          placeholder="ejemplo@amias.com"
          className="w-full px-3.5 py-3 border border-[#cccccc] text-xs focus:outline-none focus:border-[#C9A45C] rounded-xl font-sans"
        />
      </div>

      <div className="space-y-1.5">
        <label className="text-[11px] uppercase tracking-wider font-semibold text-neutral-700 flex items-center gap-1.5">
          <Lock className="w-3.5 h-3.5 text-[#9A7634]" />
          Contraseña *
        </label>
        <input
          type="password"
          required
          value={password}
          onChange={(e) => onChangePassword(e.target.value)}
          placeholder="••••••••"
          className="w-full px-3.5 py-3 border border-[#cccccc] text-xs focus:outline-none focus:border-[#C9A45C] rounded-xl font-sans"
        />
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="btn-dawn-primary w-full py-4 text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-2 transition active:scale-95 disabled:opacity-50 cursor-pointer"
      >
        <span>{isSubmitting ? 'Verificando...' : 'Ingresar a Mi Cuenta'}</span>
        <ArrowRight className="w-4 h-4" />
      </button>
    </form>
  );
};

interface RegisterFormProps {
  regName: string;
  regAlias: string;
  regPhone: string;
  regEmail: string;
  regPassword: string;
  isSubmitting: boolean;
  onChangeName: (val: string) => void;
  onChangeAlias: (val: string) => void;
  onChangePhone: (val: string) => void;
  onChangeEmail: (val: string) => void;
  onChangePassword: (val: string) => void;
  onSubmit: (e: React.FormEvent) => void;
}

export const RegisterForm: React.FC<RegisterFormProps> = ({
  regName,
  regAlias,
  regPhone,
  regEmail,
  regPassword,
  isSubmitting,
  onChangeName,
  onChangeAlias,
  onChangePhone,
  onChangeEmail,
  onChangePassword,
  onSubmit,
}) => {
  return (
    <form
      onSubmit={onSubmit}
      className="space-y-5 border border-[#e8e8e8] p-8 rounded-3xl bg-white shadow-sm"
    >
      <div className="space-y-1 text-center pb-1">
        <h2 className="font-display text-lg font-semibold tracking-tight text-[#121212]">
          Crear Cuenta
        </h2>
        <p className="text-xs text-neutral-500 max-w-xs mx-auto">
          Regístrate para guardar tus tallas y seguir tus pedidos.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div className="space-y-1.5">
          <label className="text-[11px] uppercase tracking-wider font-semibold text-neutral-700 flex items-center gap-1.5">
            <UserIcon className="w-3.5 h-3.5 text-[#9A7634]" />
            Nombre Completo *
          </label>
          <input
            type="text"
            required
            value={regName}
            onChange={(e) => onChangeName(e.target.value)}
            placeholder="Ej. Juan Pérez"
            className="w-full px-3.5 py-3 border border-[#cccccc] text-xs focus:outline-none focus:border-[#C9A45C] rounded-xl font-sans"
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="text-[11px] uppercase tracking-wider font-semibold text-neutral-700">
              Alias corto (opcional)
            </label>
            <span className="text-[10px] font-mono text-neutral-400">{regAlias.length}/16</span>
          </div>
          <input
            type="text"
            maxLength={16}
            value={regAlias}
            onChange={(e) => onChangeAlias(e.target.value.slice(0, 16))}
            placeholder="Ej. Leonid"
            className="w-full px-3.5 py-3 border border-[#cccccc] text-xs focus:outline-none focus:border-[#C9A45C] rounded-xl font-sans"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="text-[11px] uppercase tracking-wider font-semibold text-neutral-700 flex items-center gap-1.5">
          <Phone className="w-3.5 h-3.5 text-[#9A7634]" />
          Teléfono WhatsApp *
        </label>
        <input
          type="tel"
          required
          value={regPhone}
          onChange={(e) => onChangePhone(e.target.value)}
          placeholder="Ej. 900112233"
          className="w-full px-3.5 py-3 border border-[#cccccc] text-xs focus:outline-none focus:border-[#C9A45C] rounded-xl font-mono"
        />
      </div>

      <div className="space-y-1.5">
        <label className="text-[11px] uppercase tracking-wider font-semibold text-neutral-700 flex items-center gap-1.5">
          <Mail className="w-3.5 h-3.5 text-[#9A7634]" />
          Correo Electrónico *
        </label>
        <input
          type="email"
          required
          value={regEmail}
          onChange={(e) => onChangeEmail(e.target.value)}
          placeholder="tu.correo@gmail.com"
          className="w-full px-3.5 py-3 border border-[#cccccc] text-xs focus:outline-none focus:border-[#C9A45C] rounded-xl font-sans"
        />
      </div>

      <div className="space-y-1.5">
        <label className="text-[11px] uppercase tracking-wider font-semibold text-neutral-700 flex items-center gap-1.5">
          <Lock className="w-3.5 h-3.5 text-[#9A7634]" />
          Crear Contraseña * (Mín. 6 caracteres)
        </label>
        <input
          type="password"
          required
          minLength={6}
          value={regPassword}
          onChange={(e) => onChangePassword(e.target.value)}
          placeholder="••••••••"
          className="w-full px-3.5 py-3 border border-[#cccccc] text-xs focus:outline-none focus:border-[#C9A45C] rounded-xl font-sans"
        />
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="btn-dawn-primary w-full py-4 text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-2 transition active:scale-95 disabled:opacity-50 cursor-pointer"
      >
        <span>{isSubmitting ? 'Creando Cuenta...' : 'Registrarme y Acceder'}</span>
        <ArrowRight className="w-4 h-4" />
      </button>
    </form>
  );
};
