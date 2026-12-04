'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Zap, RefreshCw, AlertTriangle, CheckCircle2, TrendingUp } from 'lucide-react';
import { catalogApi, inventoryApi } from '../../../lib/api';
import { getErrorMessage } from '../../../lib/utils/error-message';
import { ColorOption, ConcertDeficitPredictionResponse, CutOption, PrefilledBatchData, buildDeficitBatchPrefill } from '../types/batch.types';

export interface ConcertEventSelectorOption {
  id: string;
  name: string;
  eventType?: 'CONCERT' | 'SPECIAL_EVENT';
  venue?: string | null;
  capacity?: number | null;
  eventDate?: string | null;
}

export interface ConcertDeficitPredictorSectionProps { authToken: string; refreshSignal: number; initialEvents?: ConcertEventSelectorOption[]; onAutoFillBatch: (prefilledData: PrefilledBatchData) => void; }

export const ConcertDeficitPredictorSection: React.FC<ConcertDeficitPredictorSectionProps> = ({ authToken, refreshSignal, initialEvents, onAutoFillBatch }) => {
  const [events, setEvents] = useState<ConcertEventSelectorOption[]>(initialEvents || []);
  const [cuts, setCuts] = useState<CutOption[]>([]);
  const [colors, setColors] = useState<ColorOption[]>([]);
  const [selectedEventId, setSelectedEventId] = useState<string>('');
  const [selectedCutId, setSelectedCutId] = useState<string>('');
  const [selectedColorId, setSelectedColorId] = useState<string>('');
  const [prediction, setPrediction] = useState<ConcertDeficitPredictionResponse | null>(null);
  const [loadingSelectors, setLoadingSelectors] = useState<boolean>(true);
  const [loadingPrediction, setLoadingPrediction] = useState<boolean>(false);
  const [isPrefilling, setIsPrefilling] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function loadMasterSelectors() {
      try {
        setLoadingSelectors(true);
        const [eventsList, params] = await Promise.all([
          initialEvents && initialEvents.length > 0
            ? Promise.resolve(initialEvents)
            : catalogApi.getConcertEvents().catch(() => []),
          inventoryApi.getParameters(),
        ]);
        if (cancelled) return;
        const concertEventsOnly = (eventsList || []).filter((e) => e.eventType !== 'SPECIAL_EVENT');
        setEvents(concertEventsOnly);
        setCuts(params.cuts || []);
        setColors(params.colors || []);
        if (concertEventsOnly[0]?.id) setSelectedEventId((prev) => prev || concertEventsOnly[0].id);
        if (params.cuts?.[0]?.id) setSelectedCutId((prev) => prev || params.cuts[0].id);
        if (params.colors?.[0]?.id) setSelectedColorId((prev) => prev || params.colors[0].id);
      } catch (err: unknown) {
        if (!cancelled) setErrorMsg(getErrorMessage(err, 'No se pudieron inicializar los selectores predictivos.'));
      } finally {
        if (!cancelled) setLoadingSelectors(false);
      }
    }
    loadMasterSelectors();
    return () => { cancelled = true; };
  }, [initialEvents]);

  const fetchPrediction = useCallback(async () => {
    const token = authToken || (typeof window !== 'undefined' ? localStorage.getItem('access_token') || '' : '');
    if (!selectedEventId) return;
    try {
      setLoadingPrediction(true);
      setErrorMsg(null);
      const data = await inventoryApi.getConcertDeficitPrediction(selectedEventId, { cutId: selectedCutId || undefined, colorId: selectedColorId || undefined }, token);
      setPrediction(data);
    } catch (err: unknown) {
      setErrorMsg(getErrorMessage(err, 'Error al calcular el balance predictivo de demanda vs. stock físico.'));
    } finally {
      setLoadingPrediction(false);
    }
  }, [authToken, selectedEventId, selectedCutId, selectedColorId]);

  useEffect(() => {
    if (selectedEventId) fetchPrediction();
  }, [selectedEventId, selectedCutId, selectedColorId, refreshSignal, fetchPrediction]);

  const activeColor = colors.find((c) => c.id === selectedColorId);
  const canAutoFill = Boolean(prediction && prediction.requiresReplenishment === true && prediction.totalNetDeficit > 0);
  const selectCls = 'w-full px-3.5 py-2.5 border border-[#cccccc] rounded-xl text-xs font-bold bg-white text-[#121212] focus:outline-none focus:border-[#121212] cursor-pointer';

  const handleAutoFillClick = () => {
    if (!prediction || !canAutoFill || isPrefilling || loadingPrediction) return;
    setIsPrefilling(true);
    try {
      const prefill = buildDeficitBatchPrefill(prediction, selectedCutId, selectedColorId);
      if (prefill.items.length === 0) {
        setErrorMsg('No existen quiebres proyectados para precargar en el lote.');
        return;
      }
      onAutoFillBatch(prefill);
    } finally {
      setTimeout(() => setIsPrefilling(false), 350);
    }
  };

  return (
    <div className="border border-[#e8e8e8] rounded-3xl p-4 sm:p-6 lg:p-8 bg-white shadow-sm space-y-5">
      <div className="flex flex-col items-center text-center sm:flex-row sm:items-center sm:text-left justify-between gap-4 border-b border-[#f0f0f0] pb-4">
        <div className="space-y-0.5">
          <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#9A7634] block">
            Estimación por aforo
          </span>
          <h2 className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-[#121212]">
            Predicción de Demanda por Concierto
          </h2>
          <p className="text-[13px] text-[#666666]">
            Consumo proyectado por talla frente al stock disponible.
          </p>
        </div>
        <button
          type="button"
          onClick={fetchPrediction}
          disabled={loadingPrediction || !selectedEventId}
          className="btn-dawn-secondary px-3.5 py-2 text-[11px] font-bold uppercase tracking-wider inline-flex items-center justify-center gap-1.5 self-center sm:self-auto cursor-pointer disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loadingPrediction ? 'animate-spin' : ''}`} />
          <span>Recalcular Balance</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-white p-4 rounded-2xl border border-[#e8e8e8]">
        <div>
          <label className="text-[10px] uppercase tracking-wider font-bold text-neutral-600 block mb-1.5">
            1. Concierto Activo (Recinto &amp; Aforo)
          </label>
          <select value={selectedEventId} disabled={loadingSelectors || events.length === 0} onChange={(e) => setSelectedEventId(e.target.value)} className={selectCls}>
            {events.length === 0 ? (
              <option value="">Sin conciertos registrados en cartelera</option>
            ) : (
              events.map((evt) => (
                <option key={evt.id} value={evt.id}>
                  {evt.name} — {evt.venue} | Aforo: {Number(evt.capacity || 45000).toLocaleString('es-PE')}
                </option>
              ))
            )}
          </select>
        </div>
        <div>
          <label className="text-[10px] uppercase tracking-wider font-bold text-neutral-600 block mb-1.5">
            2. Silueta / Corte Textil
          </label>
          <select value={selectedCutId} disabled={loadingSelectors || cuts.length === 0} onChange={(e) => setSelectedCutId(e.target.value)} className={selectCls}>
            {cuts.map((cut) => (
              <option key={cut.id} value={cut.id}>
                {cut.name} - {cut.grammageGsm}g
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-[10px] uppercase tracking-wider font-bold text-neutral-600 block mb-1.5">
            3. Color Reactivo (#HEX)
          </label>
          <div className="flex items-center gap-2.5">
            <span
              className="w-7 h-7 rounded-full border border-neutral-300 shrink-0 shadow-inner"
              style={{ backgroundColor: activeColor?.hexCode || prediction?.colorHexCode || '#121212' }}
              title={activeColor ? `${activeColor.name} (${activeColor.hexCode})` : 'Muestra de Color'}
            />
            <select value={selectedColorId} disabled={loadingSelectors || colors.length === 0} onChange={(e) => setSelectedColorId(e.target.value)} className={selectCls}>
              {colors.map((col) => (
                <option key={col.id} value={col.id}>
                  {col.name} ({col.hexCode.toUpperCase()})
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {errorMsg && (
        <div className="p-3.5 bg-red-50 border border-red-300 rounded-2xl text-red-800 text-xs font-semibold flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-[#e8e8e8] p-5 rounded-2xl">
          <span className="text-[10px] uppercase tracking-widest text-neutral-400 font-bold block">
            Aforo del Recinto ({prediction?.venue || 'Estadio'})
          </span>
          <p className="text-2xl font-extrabold font-mono mt-1 text-[#121212]">
            {prediction ? prediction.venueCapacity.toLocaleString('es-PE') : '—'}{' '}
            <span className="text-xs font-sans font-semibold text-neutral-500">asistentes</span>
          </p>
          <span className="text-[11px] text-neutral-500 mt-1 block">
            Evento: <strong>{prediction?.concertName || 'Selecciona un concierto'}</strong>
          </span>
        </div>
        <div className="bg-white border border-[#e8e8e8] p-5 rounded-2xl">
          <span className="text-[10px] uppercase tracking-widest text-neutral-400 font-bold block">Demanda Total Estimada (× 0.004)</span>
          <p className="text-2xl font-extrabold font-mono mt-1 text-[#121212]">{prediction ? `${prediction.totalEstimatedDemand} und` : '—'}</p>
          <span className="text-[11px] text-neutral-500 mt-1 block">Conversión heurística industrial del 0.4%</span>
        </div>
        <div className={`border p-5 rounded-2xl ${canAutoFill ? 'bg-red-50/70 border-red-300' : 'bg-emerald-50/60 border-emerald-200'}`}>
          <span className="text-[10px] uppercase tracking-widest text-neutral-500 font-bold block">Déficit Neto Operativo Total</span>
          <p className={`text-2xl font-extrabold font-mono mt-1 ${canAutoFill ? 'text-red-600' : 'text-emerald-700'}`}>
            {prediction ? (canAutoFill ? `-${prediction.totalNetDeficit} und` : '0 und (Cubierto)') : '—'}
          </p>
          <span className="text-[11px] text-neutral-600 mt-1 block">
            {canAutoFill ? 'Quiebre proyectado detectado: requiere reabastecimiento' : 'El almacén cubre el 100% de la gira para este SKU'}
          </span>
        </div>
      </div>

      <div className="bg-white border border-[#e8e8e8] rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-col items-center text-center sm:flex-row sm:items-center sm:text-left justify-between gap-3">
          <div>
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#121212]">
              Tabla Reactiva de Balance: Demanda Empírica vs. Stock Físico
            </h3>
            <p className="text-[11px] text-neutral-500 mt-0.5">
              SKU Analizado: <strong>{prediction?.cutName || '—'}</strong> • Color: <strong>{prediction?.colorName || '—'}</strong>
            </p>
          </div>
          <button
            type="button"
            disabled={!canAutoFill || loadingPrediction || isPrefilling}
            onClick={handleAutoFillClick}
            title={!canAutoFill ? 'No existen quiebres proyectados para este evento' : 'Precargar tallas con déficit proyectado en el modal de lote'}
            className={`w-full sm:w-auto justify-center text-xs font-extrabold uppercase tracking-wider px-4 py-2.5 rounded-xl border inline-flex items-center gap-2 transition ${
              canAutoFill && !isPrefilling
                ? 'btn-dawn-primary border-[#121212] cursor-pointer shadow-sm active:scale-95'
                : 'bg-neutral-200 text-neutral-400 cursor-not-allowed border-transparent'
            }`}
          >
            <Zap className={`w-4 h-4 ${canAutoFill && !isPrefilling ? 'text-amber-300' : 'text-neutral-400'}`} />
            <span>{isPrefilling ? 'Precargando Lote...' : 'Auto-rellenar Lote con Déficit'}</span>
          </button>
        </div>

        <div className="overflow-x-auto border border-[#e8e8e8] rounded-xl">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#fafafa] border-b border-[#e8e8e8] text-[10px] font-bold uppercase tracking-wider text-neutral-500">
                <th className="py-3 px-4">Talla</th>
                <th className="py-3 px-4 text-center">Distribución Empírica (%)</th>
                <th className="py-3 px-4 text-right">Demanda Proyectada (und)</th>
                <th className="py-3 px-4 text-right">Stock Físico en Almacén (und)</th>
                <th className="py-3 px-4 text-right">Déficit Neto Operativo</th>
                <th className="py-3 px-4 text-center">Estado de Abastecimiento</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eeeeee]">
              {!prediction || prediction.breakdown.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-neutral-400 font-semibold uppercase tracking-wider">
                    {loadingPrediction ? 'Calculando proyección heurística por tallas...' : 'Selecciona un concierto para visualizar la distribución por tallas'}
                  </td>
                </tr>
              ) : (
                prediction.breakdown.map((row) => {
                  const hasDeficit = row.netDeficit > 0;
                  return (
                    <tr key={row.sizeId} className={hasDeficit ? 'bg-red-50/40 hover:bg-red-50/70' : 'hover:bg-neutral-50'}>
                      <td className="py-3.5 px-4 font-mono font-extrabold text-sm text-[#121212]">Talla {row.sizeLabel}</td>
                      <td className="py-3.5 px-4 text-center font-mono font-semibold text-neutral-600">{row.empiricalPercentage}%</td>
                      <td className="py-3.5 px-4 text-right font-mono font-bold text-[#121212]">{row.predictedDemand} und</td>
                      <td className="py-3.5 px-4 text-right font-mono font-bold text-neutral-700">{row.currentStock} und</td>
                      <td className={`py-3.5 px-4 text-right font-mono ${hasDeficit ? 'text-red-600 font-bold text-sm' : 'text-emerald-700 font-semibold'}`}>
                        {hasDeficit ? `-${row.netDeficit} und` : '0 und'}
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        {hasDeficit ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-red-100 text-red-700 border border-red-300">
                            DÉFICIT: -{row.netDeficit} und
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                            CUBIERTO
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export const DemandPredictionTab = ConcertDeficitPredictorSection;
