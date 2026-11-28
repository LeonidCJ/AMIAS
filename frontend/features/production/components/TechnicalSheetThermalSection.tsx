import React from 'react';
import { Flame, CheckSquare } from 'lucide-react';
import { QueueItem } from '../../../components/admin/ProductionQueueTable';

interface TechnicalSheetThermalSectionProps {
  item: QueueItem;
  chestCm: number;
  lengthCm: number;
  curingTemp: string;
  mainPressTime: string;
  postPressTime: string;
  pressureSpec: string;
}

export const TechnicalSheetThermalSection: React.FC<TechnicalSheetThermalSectionProps> = ({
  item,
  chestCm,
  lengthCm,
  curingTemp,
  mainPressTime,
  postPressTime,
  pressureSpec,
}) => {
  return (
    <>
      {/* Section 2: Thermal DTF Parameters */}
      <div className="p-4 border-2 border-[#121212] bg-neutral-50 rounded-2xl print:rounded-lg space-y-3">
        <div className="flex flex-col sm:flex-row print:flex-row sm:items-center print:items-center justify-between gap-2 border-b border-neutral-200 pb-2">
          <div className="flex items-center gap-2">
            <Flame className="w-4 h-4 text-amber-600" />
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#121212]">
              3. Parámetros Térmicos de Taller — Transferencia y Curado DTF (300 DPI)
            </h3>
          </div>
          <span className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 bg-amber-100 text-amber-900 border border-amber-300 rounded">
            Calibración para {item.grammageGsm}g GSM
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 print:grid-cols-4 gap-2.5 text-xs">
          <div className="bg-white p-2.5 border border-neutral-200 rounded-xl print:rounded-md space-y-0.5">
            <span className="text-[10px] font-mono uppercase text-neutral-400 font-bold block">
              Temperatura Plancha
            </span>
            <strong className="text-sm font-mono font-extrabold text-[#121212] block">
              {curingTemp}
            </strong>
            <span className="text-[10px] text-neutral-500 block">Pre-calentado: 3 seg</span>
          </div>

          <div className="bg-white p-2.5 border border-neutral-200 rounded-xl print:rounded-md space-y-0.5">
            <span className="text-[10px] font-mono uppercase text-neutral-400 font-bold block">
              Tiempo 1ra Bajada
            </span>
            <strong className="text-sm font-mono font-extrabold text-[#121212] block">
              {mainPressTime}
            </strong>
            <span className="text-[10px] text-neutral-500 block">Pelado tibio/frío (8s)</span>
          </div>

          <div className="bg-white p-2.5 border border-neutral-200 rounded-xl print:rounded-md space-y-0.5">
            <span className="text-[10px] font-mono uppercase text-neutral-400 font-bold block">
              Presión Neumática
            </span>
            <strong className="text-xs font-mono font-extrabold text-[#121212] block">
              {pressureSpec}
            </strong>
            <span className="text-[10px] text-neutral-500 block">Plato uniforme</span>
          </div>

          <div className="bg-white p-2.5 border border-neutral-200 rounded-xl print:rounded-md space-y-0.5">
            <span className="text-[10px] font-mono uppercase text-neutral-400 font-bold block">
              2do Sellado
            </span>
            <strong className="text-xs font-mono font-extrabold text-[#121212] block">
              {postPressTime}
            </strong>
            <span className="text-[10px] text-neutral-500 block">Duración &gt; 50 lavadas</span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 print:grid-cols-3 gap-2 text-[10px] font-mono text-neutral-700">
          <div className="bg-white px-2.5 py-1.5 rounded-lg border border-neutral-200">
            <strong>Polvo Poliamida TPU:</strong> Horno túnel 115 °C × 120s.
          </div>
          <div className="bg-white px-2.5 py-1.5 rounded-lg border border-neutral-200">
            <strong>Inyección Tinta:</strong> 300 DPI • CMYK + Blanca 85%.
          </div>
          <div className="bg-white px-2.5 py-1.5 rounded-lg border border-neutral-200">
            <strong>Voucher Validado:</strong> OP #{item.receiptOperationCode || 'VERIFICADO-SHA256'}
          </div>
        </div>
      </div>

      {/* Section 3: Workshop Operator Quality Control Checklist */}
      <div className="p-3.5 border border-[#e8e8e8] rounded-2xl print:rounded-lg bg-white space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-mono uppercase tracking-widest font-bold text-neutral-500 flex items-center gap-1.5">
            <CheckSquare className="w-3.5 h-3.5 text-neutral-800" />
            <span>4. CONTROL DE CALIDAD EN TALLER (FIRMA DE CONFORMIDAD)</span>
          </span>
          <span className="text-[10px] font-mono text-neutral-400">
            Impreso: {new Date().toLocaleString('es-PE')}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 print:grid-cols-4 gap-2.5 text-[11px]">
          <div className="p-2 border border-neutral-200 rounded-xl print:rounded-md flex items-center gap-2">
            <span className="w-3.5 h-3.5 border border-neutral-900 rounded-xs inline-block shrink-0" />
            <span>Corte ({chestCm}×{lengthCm} cm)</span>
          </div>
          <div className="p-2 border border-neutral-200 rounded-xl print:rounded-md flex items-center gap-2">
            <span className="w-3.5 h-3.5 border border-neutral-900 rounded-xs inline-block shrink-0" />
            <span>Purga humedad (3s)</span>
          </div>
          <div className="p-2 border border-neutral-200 rounded-xl print:rounded-md flex items-center gap-2">
            <span className="w-3.5 h-3.5 border border-neutral-900 rounded-xs inline-block shrink-0" />
            <span>Curado ({curingTemp} / {mainPressTime})</span>
          </div>
          <div className="p-2 border border-neutral-200 rounded-xl print:rounded-md flex items-center gap-2">
            <span className="w-3.5 h-3.5 border border-neutral-900 rounded-xs inline-block shrink-0" />
            <span>Sellado Teflón y Empaque</span>
          </div>
        </div>
      </div>
    </>
  );
};
