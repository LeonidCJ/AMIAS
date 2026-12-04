'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  Search,
  ShieldCheck,
  UserCog,
  AlertCircle,
} from 'lucide-react';
import { authApi } from '../../lib/api';
import { AUTH_CHANGE_EVENT } from '../../lib/auth/session';
import { loadStoreSupportContact } from '../../lib/utils/store-contact';
import { EditAdminUserModal } from './modals/EditAdminUserModal';

interface AdminUserRow {
  id: string;
  email: string;
  customerName?: string | null;
  alias?: string | null;
  customerPhone?: string | null;
  role: 'ADMIN' | 'OPERARIO' | 'CLIENT';
  twoFactorEnabled: boolean;
  createdAt: string;
}

interface RoleAuditRow {
  id: string;
  actorEmail: string;
  targetEmail: string;
  previousRole: string;
  newRole: string;
  reason?: string | null;
  createdAt: string;
}

interface UsersRolesTabProps {
  authToken: string;
}

const ROLE_BADGE_STYLE: Record<string, string> = {
  ADMIN: 'bg-[#121212] text-[#E6C987] border border-[#C9A45C]',
  OPERARIO: 'bg-amber-50 text-amber-900 border border-amber-300',
  CLIENT: 'bg-[#fafafa] text-neutral-600 border border-[#e5e5e5]',
};

export const UsersRolesTab: React.FC<UsersRolesTabProps> = ({ authToken }) => {
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [auditLogs, setAuditLogs] = useState<RoleAuditRow[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [editingUser, setEditingUser] = useState<AdminUserRow | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const currentUserId =
    typeof window !== 'undefined' ? localStorage.getItem('user_id') || '' : '';

  const fetchUsers = useCallback(
    async (search = '') => {
      if (!authToken) return;
      try {
        setLoading(true);
        const data = await authApi.listAdminUsers(authToken, search);
        setUsers(data.users || []);
        setAuditLogs(data.auditLogs || []);
      } catch (err: unknown) {
        const text = err instanceof Error ? err.message : 'No se pudieron cargar los usuarios.';
        setFeedback({ type: 'error', text });
      } finally {
        setLoading(false);
      }
    },
    [authToken],
  );

  useEffect(() => {
    fetchUsers('');
  }, [fetchUsers]);

  const handleConfirmChange = async (payload: {
    customerName?: string;
    alias?: string;
    customerPhone?: string;
    email?: string;
    role?: string;
    syncOrders: boolean;
    reason?: string;
    currentPassword: string;
  }) => {
    if (!editingUser) return;
    setFeedback(null);
    try {
      setSubmitting(true);
      const res = await authApi.updateAdminUser(editingUser.id, payload, authToken);
      if (editingUser.id === currentUserId && res.user) {
        if (res.user.customerName) localStorage.setItem('user_name', res.user.customerName);
        if (res.user.alias !== undefined) localStorage.setItem('user_alias', res.user.alias || '');
        if (res.user.email) localStorage.setItem('user_email', res.user.email);
        if (res.user.customerPhone !== undefined) localStorage.setItem('user_phone', res.user.customerPhone || '');
        window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
      }
      if (res.user?.role === 'ADMIN') {
        loadStoreSupportContact(true);
      }
      setFeedback({ type: 'success', text: res.message });
      setEditingUser(null);
      await fetchUsers(query);
    } catch (err: unknown) {
      const text = err instanceof Error ? err.message : 'Error al actualizar usuario.';
      setFeedback({ type: 'error', text });
    } finally {
      setSubmitting(false);
    }
  };

  const assignableRoles = ['OPERARIO', 'ADMIN', 'CLIENT'];

  return (
    <div className="space-y-6 font-sans">
      <div className="border border-[#e8e8e8] p-4 sm:p-6 lg:p-8 bg-white rounded-3xl space-y-6 shadow-sm min-h-[600px]">
        <div className="flex flex-col items-center text-center sm:flex-row sm:items-center sm:text-left justify-between border-b border-[#f0f0f0] pb-4 gap-4">
          <div className="space-y-0.5">
            <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#9A7634] block">
              Permisos del taller
            </span>
            <h2 className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-[#121212]">
              Equipo y Roles
            </h2>
            <p className="text-[13px] text-[#666666]">
              Asigna cuentas de taller o administrador ({assignableRoles.join(' / ')}).
            </p>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              fetchUsers(query);
            }}
            className="flex items-center gap-2 w-full sm:w-auto"
          >
            <div className="relative flex-1 sm:w-64">
              <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar correo o nombre"
                className="w-full pl-9 pr-3 py-2 bg-[#fafafa] border border-[#d4d4d4] rounded-full text-xs text-[#121212] placeholder:text-neutral-400 focus:outline-none focus:border-[#121212]"
              />
            </div>
            <button
              type="submit"
              className="h-9 px-4 rounded-full bg-[#121212] text-white text-xs font-semibold cursor-pointer hover:bg-[#262626] transition"
            >
              Buscar
            </button>
          </form>
        </div>

        {feedback && (
          <div
            className={`p-4 border text-xs font-semibold flex items-center gap-2 rounded-2xl ${
              feedback.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-red-50 border-red-200 text-red-800'
            }`}
          >
            {feedback.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
            )}
            <span>{feedback.text}</span>
          </div>
        )}

        <div className="border border-[#e8e8e8] rounded-2xl overflow-hidden shadow-xs bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#fafafa] border-b border-[#e5e5e5] text-[10px] font-mono uppercase tracking-wider text-neutral-500">
              <tr>
                <th className="py-3.5 px-5">Usuario</th>
                <th className="py-3.5 px-4">Teléfono</th>
                <th className="py-3.5 px-4">Rol Actual</th>
                <th className="py-3.5 px-4">2FA</th>
                <th className="py-3.5 px-5 text-right">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f0f0f0]">
              {loading ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-neutral-400">
                    Cargando cuentas registradas...
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-neutral-400">
                    No se encontraron usuarios con ese criterio.
                  </td>
                </tr>
              ) : (
                users.map((u) => (
                  <tr key={u.id} className="hover:bg-[#fafafa]/60">
                    <td className="py-3.5 px-5">
                      <div className="flex items-center gap-2">
                        <strong className="text-[#121212] font-semibold">
                          {u.customerName || u.email.split('@')[0]}
                        </strong>
                        {u.id === currentUserId && (
                          <span className="px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-[#9A7634] text-[10px] font-mono font-bold">
                            Tu cuenta
                          </span>
                        )}
                      </div>
                      <span className="text-[11px] font-mono text-neutral-500">{u.email}</span>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-neutral-600">
                      {u.customerPhone || '—'}
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex px-2.5 py-0.5 rounded-full text-[10px] font-bold font-mono tracking-wider ${
                          ROLE_BADGE_STYLE[u.role] || ROLE_BADGE_STYLE.CLIENT
                        }`}
                      >
                        {u.role}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      {u.twoFactorEnabled ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                          <ShieldCheck className="w-3.5 h-3.5" /> Activo
                        </span>
                      ) : (
                        <span className="text-[11px] text-neutral-400">Inactivo</span>
                      )}
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingUser(u);
                          setFeedback(null);
                        }}
                        className="h-8 px-3.5 rounded-full border border-[#121212] text-[#121212] hover:bg-[#121212] hover:text-white text-[11px] font-semibold inline-flex items-center gap-1.5 transition cursor-pointer"
                      >
                        <UserCog className="w-3.5 h-3.5" />
                        <span>Editar</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        </div>

        {auditLogs.length > 0 && (
          <div className="bg-[#fafafa] border border-[#e8e8e8] rounded-2xl p-5 space-y-3">
            <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-500 font-semibold block">
              Bitácora reciente de cambios de permisos
            </span>
            <div className="divide-y divide-[#efefef] text-xs">
              {auditLogs.slice(0, 6).map((log) => (
                <div key={log.id} className="py-2 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-neutral-700">
                    <strong className="text-[#121212]">{log.actorEmail}</strong> cambió a{' '}
                    <strong className="text-[#121212]">{log.targetEmail}</strong> de{' '}
                    <span className="font-mono">{log.previousRole}</span> a{' '}
                    <span className="font-mono font-bold text-[#9A7634]">{log.newRole}</span>
                    {log.reason ? ` (${log.reason})` : ''}
                  </span>
                  <span className="text-[10px] font-mono text-neutral-400">
                    {new Date(log.createdAt).toLocaleString('es-PE')}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {editingUser && (
        <EditAdminUserModal
          target={editingUser}
          isSelf={editingUser.id === currentUserId}
          assignableRoles={assignableRoles}
          submitting={submitting}
          onConfirm={handleConfirmChange}
          onClose={() => setEditingUser(null)}
        />
      )}
    </div>
  );
};
