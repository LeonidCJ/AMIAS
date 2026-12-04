'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  Database,
  Download,
  Lock,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  BarChart3,
} from 'lucide-react';
import { catalogApi, inventoryApi } from '../../../lib/api';
import { getErrorMessage } from '../../../lib/utils/error-message';
import {
  SalesSnapshotItem,
  triggerSalesDatasetJsonDownload,
} from '../types/batch.types';
import { ConcertEventSelectorOption } from './ConcertDeficitPredictorSection';

export interface SalesSnapshotsCalibrationSectionProps {
  authToken: string;
  refreshSignal?: number;
  initialEvents?: ConcertEventSelectorOption[];
  onNotify?: (feedback: { type: 'success' | 'error'; text: string }) => void;
}

export const SalesSnapshotsCalibrationSection: React.FC<
  SalesSnapshotsCalibrationSectionProps
> = ({ authToken, refreshSignal = 0, initialEvents, onNotify }) => {
  const [events, setEvents] = useState<ConcertEventSelectorOption[]>(initialEvents || []);
  const [selectedEventId, setSelectedEventId] = useState<string>('');
  const [snapshots, setSnapshots] = useState<SalesSnapshotItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [freezing, setFreezing] = useState<boolean>(false);
  const [exporting, setExporting] = useState<boolean>(false);
  const [localMsg, setLocalMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const resolveToken = useCallback(() => {
    return authToken || (typeof window !== 'undefined' ? localStorage.getItem('access_token') || '' : '');
  }, [authToken]);

  const loadSnapshotsAndEvents = useCallback(async () => {
    try {
      setLoading(true);
      const token = resolveToken();
      const [eventsData, snapshotsRes] = await Promise.all([
        initialEvents && initialEvents.length > 0
          ? Promise.resolve(initialEvents)
          : catalogApi.getConcertEvents().catch(() => []),
        inventoryApi.listSalesSnapshots(token).catch(() => ({
          totalSnapshots: 0,
          heuristicBaselineConversionRate: 0.004,
          empiricalSizeBaseline: { S: 0.15, M: 0.35, L: 0.35, XL: 0.15 },
          snapshots: [],
        })),
      ]);
      setEvents(eventsData);
      if (eventsData[0]?.id) setSelectedEventId((prev) => prev || eventsData[0].id);
      setSnapshots(Array.isArray(snapshotsRes) ? snapshotsRes : snapshotsRes.snapshots || []);
    } catch (err: unknown) {
      setLocalMsg({
        type: 'error',
        text: getErrorMessage(err, 'No se pudieron sincronizar los snapshots históricos de ventas.'),
      });
    } finally {
      setLoading(false);
    }
  }, [initialEvents, resolveToken]);

  useEffect(() => {
    loadSnapshotsAndEvents();
  }, [loadSnapshotsAndEvents, refreshSignal]);

  const handleFreezeSnapshot = async () => {
    if (!selectedEventId || freezing) return;
    try {
      setFreezing(true);
      setLocalMsg(null);
      const res = await inventoryApi.freezeConcertSalesSnapshot(selectedEventId, resolveToken());
      const feedback = {
        type: 'success' as const,
        text: res.message || `Snapshot ${res.snapshot.snapshotCode} congelado de forma inmutable.`,
      };
      setLocalMsg(feedback);
      onNotify?.(feedback);
      await loadSnapshotsAndEvents();
    } catch (err: unknown) {
      const feedback = {
        type: 'error' as const,
        text: getErrorMessage(err, 'Error al congelar el snapshot de ventas.'),
      };
      setLocalMsg(feedback);
      onNotify?.(feedback);
    } finally {
      setFreezing(false);
    }
  };

  const handleExportDataset = async () => {
    if (exporting) return;
    try {
      setExporting(true);
      setLocalMsg(null);
      const dataset = await inventoryApi.exportSalesDataset(resolveToken());
      triggerSalesDatasetJsonDownload(dataset, 'amias_sales_dataset.json');
      const totalRecords =
        dataset.historicalCalibrationSummary?.totalStructuredOrdersCount ??
        dataset.structuredSales?.length ??
        0;
      const totalFrozen =
        dataset.historicalCalibrationSummary?.totalSnapshotsCount ??
        dataset.immutableSnapshots?.length ??
        0;
      const feedback = {
        type: 'success' as const,
        text: `Dataset "amias_sales_dataset.json" exportado (${totalRecords} órdenes estructuradas y ${totalFrozen} snapshots).`,
      };
      setLocalMsg(feedback);
      onNotify?.(feedback);
    } catch (err: unknown) {
      const feedback = {
        type: 'error' as const,
        text: getErrorMessage(err, 'Error al exportar el dataset JSON de ventas.'),
      };
      setLocalMsg(feedback);
      onNotify?.(feedback);
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="border border-[#e8e8e8] rounded-3xl p-4 sm:p-6 lg:p-8 bg-white shadow-sm space-y-6">
      <div className="flex flex-col items-center text-center sm:flex-row sm:items-center sm:text-left justify-between gap-4 border-b border-[#f0f0f0] pb-4">
        <div className="space-y-0.5">
          <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#9A7634] block">
            Histórico de eventos
          </span>
          <h2 className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-[#121212]">
            Cierre de Ventas y Exportación
          </h2>
          <p className="text-[13px] text-[#666666]">
            Resumen real por evento y respaldo analítico del catálogo.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center sm:justify-end gap-2.5 w-full sm:w-auto">
          <button
            type="button"
            onClick={loadSnapshotsAndEvents}
            disabled={loading}
            className="btn-dawn-secondary px-3.5 py-2 text-[11px] font-bold uppercase tracking-wider inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Sincronizar</span>
          </button>

          <button
            type="button"
            onClick={handleExportDataset}
            disabled={exporting}
            className="btn-dawn-primary px-4 py-2 text-[11px] font-bold uppercase tracking-wider inline-flex items-center gap-1.5 cursor-pointer shadow-xs disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5 text-amber-300" />
            <span>{exporting ? 'Generando JSON...' : 'Exportar amias_sales_dataset.json'}</span>
          </button>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-end gap-3 bg-[#fafafa] p-4 rounded-2xl border border-[#e8e8e8]">
        <div className="flex-1">
          <label className="text-[10px] uppercase tracking-wider font-bold text-neutral-600 block mb-1.5">
            Seleccionar Concierto para Congelar Snapshot Inmutable
          </label>
          <select
            value={selectedEventId}
            onChange={(e) => setSelectedEventId(e.target.value)}
            disabled={events.length === 0 || freezing}
            className="w-full px-3.5 py-2.5 border border-[#cccccc] rounded-xl text-xs font-bold bg-white text-[#121212] focus:outline-none focus:border-[#121212]"
          >
            {events.map((evt) => (
              <option key={evt.id} value={evt.id}>
                {evt.name} —{' '}
                {evt.eventType === 'SPECIAL_EVENT'
                  ? 'Evento Especial'
                  : `${evt.venue || 'Sin recinto'} (Aforo: ${Number(evt.capacity || 45000).toLocaleString('es-PE')})`}
              </option>
            ))}
          </select>
        </div>
        <button
          type="button"
          onClick={handleFreezeSnapshot}
          disabled={!selectedEventId || freezing}
          className="w-full sm:w-auto justify-center px-4 py-2.5 rounded-xl bg-[#121212] text-white text-xs font-extrabold uppercase tracking-wider inline-flex items-center gap-2 hover:bg-neutral-800 transition cursor-pointer disabled:opacity-50"
        >
          <Lock className="w-3.5 h-3.5 text-amber-300" />
          <span>{freezing ? 'Congelando...' : 'Congelar Snapshot Inmutable'}</span>
        </button>
      </div>

      {localMsg && (
        <div
          className={`p-3.5 border rounded-2xl text-xs font-semibold flex items-center gap-2 ${
            localMsg.type === 'success'
              ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
              : 'bg-red-50 border-red-300 text-red-800'
          }`}
        >
          {localMsg.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          ) : (
            <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
          )}
          <span>{localMsg.text}</span>
        </div>
      )}

      <div className="overflow-x-auto border border-[#e8e8e8] rounded-xl">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-[#fafafa] border-b border-[#e8e8e8] text-[10px] font-bold uppercase tracking-wider text-neutral-500">
              <th className="py-3 px-4">Código Snapshot</th>
              <th className="py-3 px-4">Recinto &amp; Aforo</th>
              <th className="py-3 px-4 text-right">Unidades Vendidas</th>
              <th className="py-3 px-4 text-right">Conversión Real</th>
              <th className="py-3 px-4 text-center">Distribución Real (S/M/L/XL)</th>
              <th className="py-3 px-4 text-right">Ingresos (PEN)</th>
              <th className="py-3 px-4 text-center">Estado</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#eeeeee]">
            {snapshots.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-7 text-center text-neutral-400 font-semibold uppercase tracking-wider">
                  {loading
                    ? 'Cargando snapshots históricos...'
                    : 'No hay snapshots congelados aún. Selecciona un concierto y presiona "Congelar Snapshot Inmutable".'}
                </td>
              </tr>
            ) : (
              snapshots.map((snap) => {
                const dist = snap.sizeDistributionJson || { S: 0, M: 0, L: 0, XL: 0 };
                return (
                  <tr key={snap.id} className="hover:bg-neutral-50">
                    <td className="py-3 px-4 font-mono font-extrabold text-[#121212]">{snap.snapshotCode}</td>
                    <td className="py-3 px-4">
                      <span className="font-bold text-[#121212] block">{snap.concertName || snap.venueName}</span>
                      <span className="text-[11px] text-neutral-500">
                        {snap.venueName} • {Number(snap.venueCapacity).toLocaleString('es-PE')} asist.
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-bold text-[#121212]">
                      {snap.totalUnitsSold} und ({snap.ordersCount} ped.)
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-bold text-amber-800">
                      {Number(snap.actualConversionRate).toFixed(5)}
                    </td>
                    <td className="py-3 px-4 text-center font-mono text-[11px] text-neutral-700">
                      S:{Math.round((dist.S || 0) * 100)}% • M:{Math.round((dist.M || 0) * 100)}% • L:
                      {Math.round((dist.L || 0) * 100)}% • XL:{Math.round((dist.XL || 0) * 100)}%
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-bold text-emerald-700">
                      S/ {Number(snap.salesRevenue).toFixed(2)}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-neutral-900 text-white">
                        <BarChart3 className="w-3 h-3 text-amber-300" />
                        INMUTABLE
                      </span>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
