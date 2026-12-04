'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  Plus,
  RefreshCw,
  Filter,
} from 'lucide-react';
import { inventoryApi } from '../../lib/api';
import { InventoryKpiCards } from '../../features/inventory/components/InventoryKpiCards';
import { InventoryStockTable } from '../../features/inventory/components/InventoryStockTable';

export interface StockSkuItem {
  id: string;
  sku: string;
  cutId: string;
  cutName: string;
  grammageGsm: number;
  colorId: string;
  colorName: string;
  colorHex: string;
  sizeId: string;
  sizeLabel: string;
  chestCm: number;
  lengthCm: number;
  shoulderCm: number;
  quantity: number;
  isCritical: boolean;
  statusLabel: 'CRÍTICO' | 'REGULAR' | 'ÓPTIMO';
  updatedAt: string;
}

export interface StockSummaryMetrics {
  totalPhysicalUnits: number;
  totalSkusCount: number;
  criticalSkusCount: number;
  regularSkusCount: number;
  optimalSkusCount: number;
  batchesThisMonthCount: number;
}

export interface InventoryMonitorTabProps {
  apiBase: string;
  refreshSignal?: number;
  onOpenRegisterBatchModal: () => void;
}

export const InventoryMonitorTab: React.FC<InventoryMonitorTabProps> = ({
  refreshSignal = 0,
  onOpenRegisterBatchModal,
}) => {
  const [stocks, setStocks] = useState<StockSkuItem[]>([]);
  const [summary, setSummary] = useState<StockSummaryMetrics>({
    totalPhysicalUnits: 0,
    totalSkusCount: 0,
    criticalSkusCount: 0,
    regularSkusCount: 0,
    optimalSkusCount: 0,
    batchesThisMonthCount: 0,
  });

  const [cuts, setCuts] = useState<{ id: string; name: string; grammageGsm: number }[]>([]);
  const [colors, setColors] = useState<{ id: string; name: string; hexCode: string }[]>([]);

  const [filterCutId, setFilterCutId] = useState<string>('');
  const [filterColorId, setFilterColorId] = useState<string>('');
  const [onlyCritical, setOnlyCritical] = useState<boolean>(false);

  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchFilterParameters = useCallback(async () => {
    try {
      const [cutsData, colorsData] = await Promise.all([
        inventoryApi.getParameterCuts(),
        inventoryApi.getParameterColors(),
      ]);
      setCuts(cutsData);
      setColors(colorsData);
    } catch {
      // Filtros opcionales silenciosos
    }
  }, []);

  const fetchStockMonitor = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const data = await inventoryApi.getStockMonitor({
        cutId: filterCutId || undefined,
        colorId: filterColorId || undefined,
        onlyCritical,
      });
      setStocks(data.stocks || data.items || []);
      if (data.summary) {
        setSummary(data.summary);
      }
    } catch (err: any) {
      setError(err.message || 'Error al sincronizar el monitor de inventario.');
    } finally {
      setLoading(false);
    }
  }, [filterCutId, filterColorId, onlyCritical]);

  useEffect(() => {
    fetchFilterParameters();
  }, [fetchFilterParameters]);

  useEffect(() => {
    fetchStockMonitor();
  }, [fetchStockMonitor, refreshSignal]);

  return (
    <div className="border border-[#e8e8e8] p-4 sm:p-6 lg:p-8 bg-white rounded-3xl space-y-6 shadow-sm font-sans">
      <div className="flex flex-col items-center text-center sm:flex-row sm:items-center sm:text-left justify-between border-b border-[#f0f0f0] pb-4 gap-4">
        <div className="space-y-0.5">
          <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#9A7634] block">
            Inventario físico
          </span>
          <h2 className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-[#121212]">
            Polos sin Estampar Disponibles
          </h2>
          <p className="text-[13px] text-[#666666]">
            Existencias por silueta, color y talla con alerta de reposición.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center sm:justify-end gap-2.5 w-full sm:w-auto">
          <button
            type="button"
            onClick={fetchStockMonitor}
            className="btn-dawn-secondary px-4 py-2.5 text-xs font-bold uppercase tracking-wider inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Actualizar Stock</span>
          </button>

          <button
            type="button"
            onClick={onOpenRegisterBatchModal}
            className="btn-dawn-primary px-5 py-2.5 text-xs font-bold uppercase tracking-wider inline-flex items-center justify-center gap-2 cursor-pointer shadow-sm"
          >
            <Plus className="w-4 h-4 text-amber-300" />
            <span>Registrar Ingreso de Lote</span>
          </button>
        </div>
      </div>

      <InventoryKpiCards summary={summary} />

      <div className="bg-[#fafafa] border border-[#e8e8e8] rounded-2xl p-3.5 sm:p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 text-xs">
          <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-500 flex items-center gap-1.5">
            <Filter className="w-3.5 h-3.5" />
            <span>Filtrar Monitor:</span>
          </span>

          <select
            value={filterCutId}
            onChange={(e) => setFilterCutId(e.target.value)}
            className="w-full sm:w-auto px-3 py-2 border border-[#cccccc] rounded-xl bg-white text-xs font-semibold focus:outline-none focus:border-[#121212]"
          >
            <option value="">Todas las Siluetas / Cortes</option>
            {cuts.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} ({c.grammageGsm}g)
              </option>
            ))}
          </select>

          <select
            value={filterColorId}
            onChange={(e) => setFilterColorId(e.target.value)}
            className="w-full sm:w-auto px-3 py-2 border border-[#cccccc] rounded-xl bg-white text-xs font-semibold focus:outline-none focus:border-[#121212]"
          >
            <option value="">Todos los Colores Reactivos</option>
            {colors.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setOnlyCritical((prev) => !prev)}
            className={`w-full sm:w-auto justify-center px-3.5 py-2 rounded-xl border text-xs font-bold uppercase tracking-wider inline-flex items-center gap-1.5 transition cursor-pointer ${
              onlyCritical
                ? 'bg-red-600 text-white border-red-600 shadow-xs'
                : 'bg-white text-neutral-700 border-[#cccccc] hover:border-neutral-900'
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>Solo Críticos (&lt; 10 und)</span>
          </button>
        </div>

        <span className="text-xs font-mono text-neutral-500 text-center md:text-right">
          Mostrando <strong>{stocks.length}</strong> de <strong>{summary.totalSkusCount}</strong> SKUs
        </span>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-300 rounded-2xl text-red-800 text-xs font-semibold flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-red-600" />
          <span>{error}</span>
        </div>
      )}

      <InventoryStockTable stocks={stocks} loading={loading} />
    </div>
  );
};
