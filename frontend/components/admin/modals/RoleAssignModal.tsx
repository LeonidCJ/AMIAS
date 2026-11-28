'use client';

import React, { useState } from 'react';
import { KeyRound } from 'lucide-react';

export interface RoleAssignTarget {
  id: string;
  email: string;
  customerName?: string | null;
  role: string;
}

interface RoleAssignModalProps {
  target: RoleAssignTarget;
  assignableRoles: string[];
  submitting: boolean;
  onConfirm: (payload: { role: string; currentPassword: string; reason?: string }) => void;
  onClose: () => void;
}

export const RoleAssignModal: React.FC<RoleAssignModalProps> = ({
  target,
  assignableRoles,
  submitting,
  onConfirm,
  onClose,
}) => {
  const [selectedRole, setSelectedRole] = useState(
    target.role === 'CLIENT' ? 'OPERARIO' : target.role,
  );
  const [currentPassword, setCurrentPassword] = useState('');
  const [reason, setReason] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onConfirm({
      role: selectedRole,
      currentPassword,
      reason: reason.trim() || undefined,
    });
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-[2px] z-50 flex items-center justify-center p-4">
      <form
        onSubmit={handleSubmit}
        className="bg-white border border-[#d4d4d4] rounded-3xl w-full max-w-md p-6 space-y-4 shadow-2xl"
      >
        <div className="space-y-1">
          <span className="text-[10px] font-mono uppercase tracking-wider text-[#9A7634] font-semibold block">
            Confirmación de privilegios
          </span>
          <h3 className="text-lg font-bold text-[#121212]">
            Asignar rol a {target.customerName || target.email}
          </h3>
          <p className="text-xs font-mono text-neutral-500">{target.email}</p>
        </div>

        <div className="space-y-1.5 text-xs">
          <label className="font-semibold text-neutral-700 block">Nuevo rol *</label>
          <select
            value={selectedRole}
            onChange={(e) => setSelectedRole(e.target.value)}
            className="w-full px-3.5 py-2.5 border border-[#cccccc] rounded-xl bg-white font-semibold"
          >
            {assignableRoles.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5 text-xs">
          <label className="font-semibold text-neutral-700 block">Motivo (opcional)</label>
          <input
            type="text"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Ej. Incorporación al taller de estampado"
            className="w-full px-3.5 py-2.5 border border-[#cccccc] rounded-xl"
          />
        </div>

        <div className="space-y-1.5 text-xs">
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
            className="w-full px-3.5 py-2.5 border border-[#cccccc] rounded-xl"
          />
        </div>

        <div className="pt-2 grid grid-cols-2 gap-3">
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
            {submitting ? 'Aplicando...' : 'Guardar rol'}
          </button>
        </div>
      </form>
    </div>
  );
};
