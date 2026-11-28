import React from 'react';
import { AlertTriangle, Layers, Package } from 'lucide-react';
import { StockSummaryMetrics } from '../../../components/admin/InventoryMonitorTab';

interface InventoryKpiCardsProps {
  summary: StockSummaryMetrics;
}

export const InventoryKpiCards: React.FC<InventoryKpiCardsProps> = ({ summary }) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <div className="bg-white border border-[#e8e8e8] p-5 rounded-2xl shadow-xs flex items-center justify-between">
        <div>
          <span className="text-[10px] uppercase tracking-widest text-neutral-400 font-bold block">
            Total Unidades Físicas en Almacén
          </span>
          <p className="text-3xl font-extrabold font-mono mt-1 text-[#121212]">
            {summary.totalPhysicalUnits.toLocaleString()}{' '}
            <span className="text-sm font-normal text-neutral-500">und</span>
          </p>
          <span className="text-[11px] text-neutral-500 mt-1 block">
            Distribuidas en {summary.totalSkusCount} SKUs registrados
          </span>
        </div>
        <div className="w-11 h-11 rounded-2xl bg-neutral-100 border border-neutral-200 flex items-center justify-center text-neutral-800">
          <Package className="w-5 h-5" />
        </div>
      </div>

      <div
        className={`p-5 rounded-2xl border shadow-xs flex items-center justify-between ${
          summary.criticalSkusCount > 0
            ? 'bg-red-50/60 border-red-300'
            : 'bg-white border-[#e8e8e8]'
        }`}
      >
        <div>
          <span className="text-[10px] uppercase tracking-widest text-red-700 font-bold block">
            SKUs en Estado Crítico (&lt; 10 und)
          </span>
          <p className="text-3xl font-extrabold font-mono mt-1 text-red-700">
            {summary.criticalSkusCount} <span className="text-sm font-normal">SKUs</span>
          </p>
          <span className="text-[11px] text-red-600/90 mt-1 block font-medium">
            {summary.criticalSkusCount > 0
              ? 'Requieren reposición inmediata de lote'
              : 'Sin alertas de quiebre de stock'}
          </span>
        </div>
        <div className="w-11 h-11 rounded-2xl bg-red-100 border border-red-200 flex items-center justify-center text-red-700">
          <AlertTriangle className="w-5 h-5" />
        </div>
      </div>

      <div className="bg-white border border-[#e8e8e8] p-5 rounded-2xl shadow-xs flex items-center justify-between">
        <div>
          <span className="text-[10px] uppercase tracking-widest text-neutral-400 font-bold block">
            Lotes Ingresados (Mes Actual)
          </span>
          <p className="text-3xl font-extrabold font-mono mt-1 text-[#121212]">
            {summary.batchesThisMonthCount}{' '}
            <span className="text-sm font-normal text-neutral-500">lotes</span>
          </p>
          <span className="text-[11px] text-emerald-700 font-medium mt-1 block">
            {summary.optimalSkusCount} SKUs óptimos • {summary.regularSkusCount} regulares
          </span>
        </div>
        <div className="w-11 h-11 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700">
          <Layers className="w-5 h-5" />
        </div>
      </div>
    </div>
  );
};
