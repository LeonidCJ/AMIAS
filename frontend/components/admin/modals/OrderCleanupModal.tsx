'use client';

import React, { useEffect, useState } from 'react';
import { HardDrive, Trash2, X } from 'lucide-react';
import { ordersApi } from '../../../lib/api';

export type CleanupScope = 'ALL_HISTORY' | 'COMPLETED' | 'CANCELLED';

interface OrderCleanupModalProps {
  authToken: string;
  onSuccess: (message: string) => void;
  onClose: () => void;
}

export const OrderCleanupModal: React.FC<OrderCleanupModalProps> = ({
  authToken,
  onSuccess,
  onClose,
}) => {
  const [scope, setScope] = useState<CleanupScope>('ALL_HISTORY');
  const [loadingSummary, setLoadingSummary] = useState(true);
  const [cleaning, setCleaning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [summary, setSummary] = useState<{
    completedCount: number;
    cancelledCount: number;
    releasableOrdersCount: number;
    mediaRefsCount: number;
  } | null>(null);

  useEffect(() => {
    let active = true;
    ordersApi
      .getWorkshopCleanupSummary(authToken)
      .then((res) => {
        if (active) setSummary(res);
      })
      .catch((err: any) => {
        if (active) setError(err.message || 'No se pudo consultar el historial disponible.');
      })
      .finally(() => {
        if (active) setLoadingSummary(false);
      });
    return () => {
      active = false;
    };
  }, [authToken]);

  const targetCount = !summary
    ? 0
    : scope === 'COMPLETED'
      ? summary.completedCount
      : scope === 'CANCELLED'
        ? summary.cancelledCount
        : summary.releasableOrdersCount;

  const handleCleanup = async () => {
    setError(null);
    try {
      setCleaning(true);
      const res = await ordersApi.cleanupWorkshopHistory(scope, authToken);
      onSuccess(
        res.message || 'Historial depurado correctamente para liberar espacio.',
      );
    } catch (err: any) {
      setError(err.message || 'No se pudo depurar el historial.');
    } finally {
      setCleaning(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/55 backdrop-blur-[2px] z-50 flex items-center justify-center p-4 font-sans">
      <div className="bg-white border-2 border-[#121212] rounded-3xl w-full max-w-lg p-6 sm:p-8 relative space-y-5 shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar modal"
          className="absolute top-6 right-6 text-neutral-400 hover:text-neutral-950 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="space-y-1.5 pr-8">
          <span className="text-[10px] font-mono uppercase tracking-[0.18em] text-[#9A7634] font-bold inline-flex items-center gap-1.5">
            <HardDrive className="w-3.5 h-3.5" />
            <span>Mantenimiento de Almacenamiento</span>
          </span>
          <h2 className="text-xl font-bold text-[#121212]">
            Liberar Espacio de Pedidos
          </h2>
          <p className="text-xs text-neutral-600 leading-relaxed">
            Elimina pedidos finalizados o cancelados junto con sus vouchers y artes DTF privados para liberar base de datos y Cloudinary. Los pedidos activos y snapshots de ventas no se modifican.
          </p>
        </div>

        {loadingSummary ? (
          <div className="p-4 rounded-2xl bg-[#fafafa] border border-[#e5e5e5] text-xs text-neutral-500 text-center">
            Calculando registros cerrados disponibles...
          </div>
        ) : summary ? (
          <div className="grid grid-cols-3 gap-2.5 text-center">
            <div className="p-3 rounded-2xl bg-[#fafafa] border border-[#e5e5e5]">
              <span className="text-[10px] uppercase font-bold text-neutral-500 block">Despachados</span>
              <strong className="text-lg font-mono text-[#121212]">{summary.completedCount}</strong>
            </div>
            <div className="p-3 rounded-2xl bg-[#fafafa] border border-[#e5e5e5]">
              <span className="text-[10px] uppercase font-bold text-neutral-500 block">Cancelados</span>
              <strong className="text-lg font-mono text-[#121212]">{summary.cancelledCount}</strong>
            </div>
            <div className="p-3 rounded-2xl bg-[#fafafa] border border-[#e5e5e5]">
              <span className="text-[10px] uppercase font-bold text-neutral-500 block">Archivos</span>
              <strong className="text-lg font-mono text-[#9A7634]">{summary.mediaRefsCount}</strong>
            </div>
          </div>
        ) : null}

        <div className="space-y-2 text-xs">
          {([
            {
              key: 'ALL_HISTORY' as const,
              title: 'Todo el historial cerrado (Despachados + Cancelados)',
              subtitle: 'Libera la mayor cantidad de filas y archivos adjuntos.',
            },
            {
              key: 'COMPLETED' as const,
              title: 'Solo pedidos Despachados / Entregados',
              subtitle: 'Conserva los registros cancelados por auditoría.',
            },
            {
              key: 'CANCELLED' as const,
              title: 'Solo pedidos Cancelados / Observados',
              subtitle: 'Limpia únicamente órdenes rechazadas o canceladas.',
            },
          ]).map((opt) => (
            <label
              key={opt.key}
              className={`flex items-start gap-3 p-3.5 rounded-2xl border cursor-pointer transition ${
                scope === opt.key
                  ? 'border-[#121212] bg-[#fafafa]'
                  : 'border-[#e5e5e5] bg-white hover:border-neutral-400'
              }`}
            >
              <input
                type="radio"
                name="cleanupScope"
                checked={scope === opt.key}
                onChange={() => setScope(opt.key)}
                className="mt-0.5 accent-[#121212]"
              />
              <div>
                <strong className="block text-[#121212]">{opt.title}</strong>
                <span className="text-[11px] text-neutral-500">{opt.subtitle}</span>
              </div>
            </label>
          ))}
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
            {error}
          </div>
        )}

        <div className="pt-1 flex items-center gap-3">
          <button
            type="button"
            onClick={onClose}
            className="btn-dawn-secondary flex-1 py-3 text-xs font-bold uppercase tracking-wider cursor-pointer"
          >
            Cancelar
          </button>
          <button
            type="button"
            disabled={cleaning || loadingSummary || targetCount === 0}
            onClick={handleCleanup}
            className="flex-1 py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition inline-flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 disabled:opacity-50"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>{cleaning ? 'Limpiando...' : `Eliminar (${targetCount})`}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
