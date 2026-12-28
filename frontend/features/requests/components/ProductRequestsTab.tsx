'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Check, CheckCircle2, Palette, Shirt, Music, Trash2, X } from 'lucide-react';
import {
  deleteProductRequest,
  fetchAdminProductRequests,
  ProductRequestItem,
  RequestCategory,
  RequestStatus,
  reviewProductRequest,
} from '@/lib/api';
import { getErrorMessage } from '@/lib/utils/error-message';
import { ConfirmAlertDialog } from '@/components/ui/ConfirmAlertDialog';

interface ProductRequestsTabProps {
  authToken: string;
  onPendingCountChange?: (count: number) => void;
}

const STATUS_BADGE: Record<RequestStatus, { label: string; cls: string }> = {
  PENDING: { label: 'Pendiente', cls: 'bg-amber-50 text-amber-800 border-amber-200' },
  APPROVED: { label: 'Aprobada', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  REJECTED: { label: 'Descartada', cls: 'bg-neutral-100 text-neutral-500 border-neutral-200' },
};

const CATEGORY_META: Record<RequestCategory, { label: string; icon: React.ReactNode }> = {
  MODEL: { label: 'Corte', icon: <Shirt className="w-3.5 h-3.5 text-[#9A7634]" /> },
  COLOR: { label: 'Color', icon: <Palette className="w-3.5 h-3.5 text-[#9A7634]" /> },
  CONCERT: { label: 'Concierto', icon: <Music className="w-3.5 h-3.5 text-[#9A7634]" /> },
};

export function ProductRequestsTab({ authToken, onPendingCountChange }: ProductRequestsTabProps) {
  const [requests, setRequests] = useState<ProductRequestItem[]>([]);
  const [pendingCount, setPendingCount] = useState(0);
  const [filter, setFilter] = useState<'ALL' | RequestStatus>('ALL');
  const [loading, setLoading] = useState(true);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ProductRequestItem | null>(null);
  const [toast, setToast] = useState<{ msg: string; err?: boolean } | null>(null);

  const showToast = useCallback((msg: string, err = false) => {
    setToast({ msg, err });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(t);
  }, [toast]);

  const loadRequests = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchAdminProductRequests(authToken);
      const nextPending = data.pendingCount || 0;
      setRequests(data.requests || []);
      setPendingCount(nextPending);
      onPendingCountChange?.(nextPending);
    } catch (err: unknown) {
      showToast(getErrorMessage(err, 'No pudimos cargar las solicitudes.'), true);
    } finally {
      setLoading(false);
    }
  }, [authToken, onPendingCountChange, showToast]);

  useEffect(() => {
    loadRequests();
  }, [loadRequests]);

  const handleReview = async (id: string, status: 'APPROVED' | 'REJECTED') => {
    const prevRequests = requests;
    const prevPending = pendingCount;
    const adminNote = (notes[id] || '').trim() || undefined;
    const nextList = requests.map((r) => (r.id === id ? { ...r, status, adminNote: adminNote ?? r.adminNote } : r));
    const nextPending = nextList.filter((r) => r.status === 'PENDING').length;
    setRequests(nextList);
    setPendingCount(nextPending);
    onPendingCountChange?.(nextPending);
    setBusyId(id);
    try {
      await reviewProductRequest(id, { status, adminNote }, authToken);
      showToast(status === 'APPROVED' ? 'Solicitud aprobada y cliente notificado.' : 'Solicitud descartada.');
    } catch (err: unknown) {
      setRequests(prevRequests);
      setPendingCount(prevPending);
      onPendingCountChange?.(prevPending);
      showToast(getErrorMessage(err, 'No se pudo actualizar la solicitud.'), true);
    } finally {
      setBusyId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    const target = deleteTarget;
    const prevRequests = requests;
    const prevPending = pendingCount;
    const nextList = requests.filter((r) => r.id !== target.id);
    const nextPending = nextList.filter((r) => r.status === 'PENDING').length;
    setRequests(nextList);
    setPendingCount(nextPending);
    onPendingCountChange?.(nextPending);
    setDeleteTarget(null);
    setBusyId(target.id);
    try {
      await deleteProductRequest(target.id, authToken);
      showToast('Solicitud eliminada.');
    } catch (err: unknown) {
      setRequests(prevRequests);
      setPendingCount(prevPending);
      onPendingCountChange?.(prevPending);
      showToast(getErrorMessage(err, 'No se pudo eliminar.'), true);
    } finally {
      setBusyId(null);
    }
  };

  const filtered = filter === 'ALL' ? requests : requests.filter((r) => r.status === filter);

  return (
    <section className="rounded-3xl border border-[#e8e8e8] bg-white p-4 sm:p-6 lg:p-8 min-h-[600px] space-y-6">
      <div className="flex flex-col items-center text-center sm:flex-row sm:items-center sm:text-left justify-between gap-4 border-b border-[#e8e8e8] pb-5">
        <div className="space-y-0.5">
          <h2 className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-[#121212]">
            Solicitudes de Clientes
          </h2>
          <p className="text-[13px] text-[#666666]">
            Pedidos de nuevos cortes, colores o giras.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-1.5 bg-[#fafafa] border border-[#e8e8e8] p-1 rounded-2xl w-full sm:w-auto">
          {([
            ['ALL', `Todas (${requests.length})`],
            ['PENDING', `Pendientes (${pendingCount})`],
            ['APPROVED', 'Aprobadas'],
            ['REJECTED', 'Descartadas'],
          ] as const).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                filter === key ? 'bg-[#121212] text-white' : 'text-neutral-600 hover:text-[#121212]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="py-16 text-center text-xs text-neutral-500">Cargando solicitudes...</div>
      ) : filtered.length === 0 ? (
        <div className="py-20 text-center border border-dashed border-[#e8e8e8] rounded-2xl text-xs text-neutral-500">
          No hay solicitudes en esta vista todavía.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((item) => {
            const cat = CATEGORY_META[item.category] || CATEGORY_META.MODEL;
            const st = STATUS_BADGE[item.status] || STATUS_BADGE.PENDING;
            const author = item.user?.customerName || item.user?.alias || item.requesterName || 'Visitante anónimo';
            const contact = item.user?.email || item.requesterEmail;

            return (
              <article
                key={item.id}
                className="rounded-2xl border border-[#e8e8e8] bg-[#fafafa] p-5 flex flex-col justify-between gap-4 hover:border-[#d4d4d4] transition"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white border border-[#e8e8e8] text-[11px] font-bold text-[#121212]">
                        {cat.icon} {cat.label}
                      </span>
                      <span className={`px-2.5 py-0.5 rounded-full border text-[11px] font-semibold ${st.cls}`}>
                        {st.label}
                      </span>
                      {item.similarCount > 1 && (
                        <span className="px-2.5 py-0.5 rounded-full bg-[#121212] text-white text-[10px] font-bold">
                          +{item.similarCount} similares
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="text-[11px] font-mono text-neutral-400">
                        {new Date(item.createdAt).toLocaleDateString('es-PE')}
                      </span>
                      <button
                        type="button"
                        disabled={busyId === item.id}
                        onClick={() => setDeleteTarget(item)}
                        title="Eliminar solicitud"
                        aria-label="Eliminar solicitud"
                        className="w-7 h-7 rounded-full text-neutral-400 hover:text-red-600 hover:bg-red-50 flex items-center justify-center transition cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5">
                    {item.preferredHex && (
                      <span
                        className="w-5 h-5 rounded-full border border-neutral-300 shrink-0"
                        style={{ backgroundColor: item.preferredHex }}
                        title={item.preferredHex}
                      />
                    )}
                    <h3 className="text-base font-bold text-[#121212] leading-snug">{item.requestedTitle}</h3>
                    {item.preferredHex && (
                      <span className="text-[11px] font-mono text-neutral-500">{item.preferredHex}</span>
                    )}
                  </div>

                  {item.details && (
                    <p className="text-xs text-neutral-600 leading-relaxed bg-white border border-[#efefef] rounded-xl px-3 py-2">
                      {item.details}
                    </p>
                  )}

                  <p className="text-[11px] text-neutral-500">
                    Por <strong className="text-[#121212]">{author}</strong>
                    {contact ? ` · ${contact}` : ''}
                    {item.user ? ' · Notificable en cuenta' : ''}
                  </p>
                </div>

                {(item.status === 'PENDING' || item.adminNote) && (
                  <div className="pt-3 border-t border-[#e8e8e8] space-y-2.5">
                    {item.adminNote && (
                      <p className="text-[11px] text-neutral-600 bg-white border border-[#e8e8e8] rounded-xl px-3 py-1.5">
                        Nota del taller: {item.adminNote}
                      </p>
                    )}

                    {item.status === 'PENDING' && (
                      <>
                        {item.user && (
                          <input
                            type="text"
                            value={notes[item.id] || ''}
                            onChange={(e) => setNotes((prev) => ({ ...prev, [item.id]: e.target.value }))}
                            placeholder="Mensaje de respuesta al cliente (opcional)"
                            maxLength={240}
                            className="w-full h-9 px-3 rounded-xl border border-[#e8e8e8] bg-white text-xs text-[#121212] focus:outline-none focus:border-[#121212]"
                          />
                        )}
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            disabled={busyId === item.id}
                            onClick={() => handleReview(item.id, 'APPROVED')}
                            className="flex-1 h-9 px-3 rounded-xl bg-emerald-600 text-white text-xs font-bold flex items-center justify-center gap-1.5 hover:bg-emerald-700 disabled:opacity-50 transition cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5" /> Aprobar
                          </button>
                          <button
                            type="button"
                            disabled={busyId === item.id}
                            onClick={() => handleReview(item.id, 'REJECTED')}
                            className="flex-1 h-9 px-3 rounded-xl border border-[#e8e8e8] bg-white text-neutral-700 text-xs font-semibold flex items-center justify-center gap-1.5 hover:bg-neutral-100 disabled:opacity-50 transition cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" /> Descartar
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {toast && (
        <div className={`fixed bottom-6 right-6 z-50 flex items-center gap-2 px-4 py-3 rounded-2xl shadow-lg border text-xs font-medium ${toast.err ? 'bg-red-50 border-red-200 text-red-700' : 'bg-emerald-50 border-emerald-200 text-emerald-800'}`}>
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{toast.msg}</span>
        </div>
      )}
      <ConfirmAlertDialog
        open={Boolean(deleteTarget)}
        title={`¿Eliminar la solicitud "${deleteTarget?.requestedTitle || ''}"?`}
        description="Esta sugerencia se borrará permanentemente del listado administrativo. Esta acción no se puede deshacer."
        confirmLabel="Eliminar solicitud"
        loading={Boolean(deleteTarget && busyId === deleteTarget.id)}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </section>
  );
}
