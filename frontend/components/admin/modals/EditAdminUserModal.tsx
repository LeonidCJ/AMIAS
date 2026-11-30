'use client';

import React, { useState } from 'react';
import { KeyRound, Mail, Phone, ShieldCheck, User, X } from 'lucide-react';

export interface AdminUserEditTarget {
  id: string;
  email: string;
  customerName?: string | null;
  alias?: string | null;
  customerPhone?: string | null;
  role: string;
}

interface EditAdminUserModalProps {
  target: AdminUserEditTarget;
  isSelf: boolean;
  assignableRoles: string[];
  submitting: boolean;
  onConfirm: (payload: {
    customerName?: string;
    alias?: string;
    customerPhone?: string;
    email?: string;
    role?: string;
    syncOrders: boolean;
    reason?: string;
    currentPassword: string;
  }) => void;
  onClose: () => void;
}

export const EditAdminUserModal: React.FC<EditAdminUserModalProps> = ({
  target,
  isSelf,
  assignableRoles,
  submitting,
  onConfirm,
  onClose,
}) => {
  const [customerName, setCustomerName] = useState(target.customerName || '');
  const [alias, setAlias] = useState(target.alias || '');
  const [email, setEmail] = useState(target.email || '');
  const [customerPhone, setCustomerPhone] = useState(target.customerPhone || '');
  const [role, setRole] = useState(target.role);
  const [syncOrders, setSyncOrders] = useState(true);
  const [reason, setReason] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onConfirm({
      customerName: customerName.trim(),
      alias: alias.trim(),
      customerPhone: customerPhone.trim(),
      email: email.trim(),
      ...(isSelf ? {} : { role }),
      syncOrders,
      ...(role !== target.role && reason.trim() ? { reason: reason.trim() } : {}),
      currentPassword,
    });
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-[2px] z-50 flex items-center justify-center p-4 overflow-y-auto">
      <form
        onSubmit={handleSubmit}
        className="bg-white border border-[#d4d4d4] rounded-3xl w-full max-w-lg p-6 sm:p-7 space-y-4 shadow-2xl relative my-auto"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar editor de usuario"
          className="absolute top-5 right-5 w-8 h-8 rounded-full flex items-center justify-center text-neutral-400 hover:text-[#121212] hover:bg-neutral-100 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="space-y-1 pr-8">
          <span className="text-[10px] font-mono uppercase tracking-wider text-[#9A7634] font-semibold block">
            {isSelf ? 'Editar tu cuenta administrativa' : 'Administración de usuario'}
          </span>
          <h3 className="text-lg font-bold text-[#121212]">
            Editar a {target.customerName || target.email}
          </h3>
          <p className="text-xs font-mono text-neutral-500">{target.email}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="space-y-1">
            <label className="font-semibold text-neutral-700 flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-[#9A7634]" /> Nombre completo *
            </label>
            <input
              type="text"
              required
              minLength={2}
              maxLength={120}
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Ej. Leonid Calongos"
              className="w-full px-3.5 py-2.5 border border-[#cccccc] rounded-xl focus:outline-none focus:border-[#121212]"
            />
          </div>

          <div className="space-y-1">
            <label className="font-semibold text-neutral-700 block">Alias (opcional)</label>
            <input
              type="text"
              maxLength={16}
              value={alias}
              onChange={(e) => setAlias(e.target.value)}
              placeholder="Ej. Leonid"
              className="w-full px-3.5 py-2.5 border border-[#cccccc] rounded-xl focus:outline-none focus:border-[#121212]"
            />
          </div>

          <div className="space-y-1">
            <label className="font-semibold text-neutral-700 flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5 text-[#9A7634]" /> Correo *
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 border border-[#cccccc] rounded-xl focus:outline-none focus:border-[#121212]"
            />
          </div>

          <div className="space-y-1">
            <label className="font-semibold text-neutral-700 flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5 text-[#9A7634]" /> Teléfono / WhatsApp
            </label>
            <input
              type="tel"
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
              placeholder="Ej. 987654321"
              className="w-full px-3.5 py-2.5 border border-[#cccccc] rounded-xl font-mono focus:outline-none focus:border-[#121212]"
            />
          </div>

          <div className="space-y-1 sm:col-span-2">
            <label className="font-semibold text-neutral-700 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[#9A7634]" /> Rol de cuenta
            </label>
            <select
              value={role}
              disabled={isSelf}
              onChange={(e) => setRole(e.target.value)}
              className="w-full px-3.5 py-2.5 border border-[#cccccc] rounded-xl bg-white font-semibold disabled:bg-neutral-100 disabled:text-neutral-500"
            >
              {assignableRoles.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
            {isSelf && (
              <span className="text-[11px] text-neutral-500 block">
                Por seguridad no puedes degradar tu propio rol desde aquí.
              </span>
            )}
          </div>

          {!isSelf && role !== target.role && (
            <div className="space-y-1 sm:col-span-2">
              <label className="font-semibold text-neutral-700 block">
                Motivo del cambio de rol (opcional)
              </label>
              <input
                type="text"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Ej. Incorporación al equipo de taller"
                className="w-full px-3.5 py-2.5 border border-[#cccccc] rounded-xl"
              />
            </div>
          )}
        </div>

        <label className="flex items-start gap-2.5 p-3 rounded-xl bg-[#fafafa] border border-[#e5e5e5] text-xs cursor-pointer">
          <input
            type="checkbox"
            checked={syncOrders}
            onChange={(e) => setSyncOrders(e.target.checked)}
            className="mt-0.5 accent-[#121212]"
          />
          <span className="text-neutral-700 leading-snug">
            Actualizar también el nombre y teléfono en los pedidos registrados de este usuario (ej. cambiar «Carlos Rivas» en la cola de taller).
          </span>
        </label>

        <div className="space-y-1 text-xs">
          <label className="font-semibold text-neutral-700 flex items-center gap-1.5">
            <KeyRound className="w-3.5 h-3.5 text-[#9A7634]" />
            Tu contraseña actual (obligatoria) *
          </label>
          <input
            type="password"
            required
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            placeholder="••••••••"
            className="w-full px-3.5 py-2.5 border border-[#cccccc] rounded-xl focus:outline-none focus:border-[#121212]"
          />
        </div>

        <div className="pt-1 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={onClose}
            className="h-10 rounded-full border border-[#d4d4d4] bg-white hover:bg-neutral-100 text-xs font-semibold cursor-pointer"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="h-10 rounded-full bg-[#121212] hover:bg-[#262626] text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
          >
            {submitting ? 'Guardando...' : 'Guardar cambios'}
          </button>
        </div>
      </form>
    </div>
  );
};
