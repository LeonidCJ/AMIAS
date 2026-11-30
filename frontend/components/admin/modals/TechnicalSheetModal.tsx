import React from 'react';
import { createPortal } from 'react-dom';
import { Printer, X, Scissors, Ruler, ShieldCheck } from 'lucide-react';
import { QueueItem } from '../ProductionQueueTable';
import {
  formatLimaDate,
  resolveReadyAndEstimatedDates,
} from '../../../lib/delivery/delivery-schedule';
import { TechnicalSheetThermalSection } from '../../../features/production/components/TechnicalSheetThermalSection';

export interface TechnicalSheetModalProps {
  item: QueueItem;
  onClose: () => void;
}

export const TechnicalSheetModal: React.FC<TechnicalSheetModalProps> = ({
  item,
  onClose,
}) => {
  const handlePrint = () => {
    window.print();
  };

  const defaultMeasures: Record<string, { chest: number; length: number; shoulder: number }> = {
    S: { chest: 55, length: 71, shoulder: 19 },
    M: { chest: 58, length: 74, shoulder: 21 },
    L: { chest: 61, length: 77, shoulder: 23 },
    XL: { chest: 64, length: 80, shoulder: 25 },
  };

  const fallback = defaultMeasures[item.sizeLabel] || defaultMeasures.L;
  const chestCm = item.chestCm ?? fallback.chest;
  const lengthCm = item.lengthCm ?? fallback.length;
  const shoulderCm = item.shoulderCm ?? fallback.shoulder;

  const isHeavyGrammage = (item.grammageGsm || 240) >= 220;
  const curingTemp = isHeavyGrammage ? '165 °C' : '160 °C';
  const mainPressTime = isHeavyGrammage ? '15 seg' : '12 seg';
  const postPressTime = '5 seg (Sellado con Teflón)';
  const pressureSpec = isHeavyGrammage ? 'Alta — 4.2 bar (60 PSI)' : 'Media — 3.5 bar (50 PSI)';

  const stageLabel =
    item.orderStatus === 'CONFIRMED'
      ? '1. Confirmado (Listo para Corte)'
      : item.orderStatus === 'IN_CUTTING'
      ? '2. En Mesa de Corte (Bloqueo HTTP 400 Activo)'
      : item.orderStatus === 'DTF_PRINTING'
      ? '3. Estampado Térmico DTF'
      : '4. Listo para Despacho';
  const { readyLabel, estimatedDeliveryLabel } = resolveReadyAndEstimatedDates({
    status: item.orderStatus,
    readyAt: item.readyAt,
    estimatedDeliveryAt: item.estimatedDeliveryAt,
    updatedAt: item.orderUpdatedAt || item.orderCreatedAt,
  });

  if (typeof document === 'undefined') return null;

  return createPortal(
    <div
      id="technical-sheet-backdrop"
      className="fixed inset-0 bg-black/60 backdrop-blur-[2px] z-50 flex items-center justify-center p-4 font-sans overflow-y-auto print:static print:bg-white print:p-0 print:block"
    >
      <div
        id="printable-technical-sheet"
        className="bg-white border-2 border-[#121212] rounded-3xl w-full max-w-3xl p-6 sm:p-8 relative space-y-5 shadow-2xl max-h-[92vh] overflow-y-auto print:max-h-none print:overflow-visible print:shadow-none print:rounded-none print:border print:border-black print:w-full print:max-w-none print:p-4 print:space-y-3"
      >
        <button
          type="button"
          onClick={onClose}
          className="no-print absolute top-6 right-6 text-neutral-400 hover:text-neutral-950 cursor-pointer p-1"
          title="Cerrar ficha técnica"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Industrial Header */}
        <div className="border-b-2 border-[#121212] pb-3 flex flex-col sm:flex-row print:flex-row sm:items-center print:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 bg-[#121212] text-white text-[10px] font-mono font-bold uppercase tracking-widest rounded">
                HOJA DE RUTA INDUSTRIAL • TALLER AMIAS
              </span>
              <span className="text-[10px] font-mono font-bold text-neutral-500 uppercase">
                FICHA FT-{item.orderNumber.replace('#', '')}
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl print:text-lg font-extrabold uppercase tracking-tight text-[#121212]">
              Ficha Técnica de Confección y Curado DTF
            </h2>
            <p className="text-xs text-neutral-500">
              Orden <strong className="text-[#121212] font-mono">{item.orderNumber}</strong> • Cliente:{' '}
              <strong className="text-[#121212]">{item.customerName}</strong> ({item.customerPhone})
            </p>
          </div>

          <div className="text-left sm:text-right print:text-right space-y-1 sm:pr-8 print:pr-0 shrink-0">
            <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-neutral-100 text-neutral-900 border border-neutral-300">
              {stageLabel}
            </span>
            <div className="text-[11px] font-mono text-neutral-500">
              {(item.orderStatus === 'READY' || item.orderStatus === 'COMPLETED') && readyLabel ? (
                <>
                  Listo Envío: <strong className="text-[#121212]">{readyLabel}</strong>
                  {estimatedDeliveryLabel ? ` · Entrega: ${estimatedDeliveryLabel}` : ''}
                </>
              ) : (
                <>
                  {item.eventDate ? 'Fecha Show:' : 'Colección:'}{' '}
                  <strong className="text-[#121212]">
                    {item.eventDate ? formatLimaDate(item.eventDate) : 'Stock permanente'}
                  </strong>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Section 1: Garment, Concert & Anatomical Cutting Specs */}
        <div className="grid grid-cols-1 md:grid-cols-12 print:grid-cols-12 gap-3">
          <div className="md:col-span-6 print:col-span-6 p-3.5 border border-[#e8e8e8] bg-[#fafafa] rounded-2xl print:rounded-lg space-y-2">
            <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-widest font-bold text-neutral-500">
              <Scissors className="w-3.5 h-3.5 text-neutral-800" />
              <span>1. ESPECIFICACIÓN TEXTIL &amp; MESA DE CORTE</span>
            </div>

            <div className="space-y-1 text-xs">
              <div className="flex justify-between border-b border-neutral-200 pb-1 gap-2">
                <span className="text-neutral-500 shrink-0">Prenda / Modelo:</span>
                <strong className="text-[#121212] text-right truncate">{item.productName}</strong>
              </div>
              <div className="flex justify-between border-b border-neutral-200 pb-1 gap-2">
                <span className="text-neutral-500 shrink-0">Gira / Concierto:</span>
                <strong className="text-[#121212] text-right truncate">
                  {item.concertEventName} ({item.eventVenue})
                </strong>
              </div>
              <div className="flex justify-between border-b border-neutral-200 pb-1">
                <span className="text-neutral-500">Silueta / Molde:</span>
                <strong className="text-[#121212]">{item.cutName}</strong>
              </div>
              <div className="flex justify-between border-b border-neutral-200 pb-1">
                <span className="text-neutral-500">Tejido &amp; Gramaje:</span>
                <strong className="font-mono text-[#121212]">
                  Algodón Reactivo 24/1 • {item.grammageGsm}g GSM
                </strong>
              </div>
              <div className="flex justify-between items-center pt-0.5">
                <span className="text-neutral-500">Talla &amp; Lote Solicitado:</span>
                <span className="font-mono font-extrabold text-xs bg-[#121212] text-white px-2.5 py-0.5 rounded">
                  TALLA {item.sizeLabel} × {item.quantity} UND
                </span>
              </div>
            </div>
          </div>

          <div className="md:col-span-6 print:col-span-6 p-3.5 border border-[#e8e8e8] bg-[#fafafa] rounded-2xl print:rounded-lg space-y-2 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-widest font-bold text-neutral-500">
                <Ruler className="w-3.5 h-3.5 text-neutral-800" />
                <span>2. PATRONAJE ANATÓMICO (TALLA {item.sizeLabel})</span>
              </div>
              <span className="text-[10px] font-mono text-neutral-400">Tolerancia ±1.0 cm</span>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="bg-white p-2.5 border border-neutral-200 rounded-xl print:rounded-md">
                <span className="text-[10px] uppercase font-bold text-neutral-400 block">
                  Ancho Pecho
                </span>
                <strong className="text-base font-mono font-extrabold text-[#121212]">
                  {chestCm} cm
                </strong>
                <span className="text-[9px] text-neutral-400 block">Sisa a sisa</span>
              </div>

              <div className="bg-white p-2.5 border border-neutral-200 rounded-xl print:rounded-md">
                <span className="text-[10px] uppercase font-bold text-neutral-400 block">
                  Largo Total
                </span>
                <strong className="text-base font-mono font-extrabold text-[#121212]">
                  {lengthCm} cm
                </strong>
                <span className="text-[9px] text-neutral-400 block">Hombro a basta</span>
              </div>

              <div className="bg-white p-2.5 border border-neutral-200 rounded-xl print:rounded-md">
                <span className="text-[10px] uppercase font-bold text-neutral-400 block">
                  Caída Hombro
                </span>
                <strong className="text-base font-mono font-extrabold text-[#121212]">
                  {shoulderCm} cm
                </strong>
                <span className="text-[9px] text-neutral-400 block">Costura cuello</span>
              </div>
            </div>

            <div className="text-[10px] text-neutral-500 bg-white border border-neutral-200 rounded-lg px-2.5 py-1 font-mono">
              Costura: Remalle industrial 4 hilos + recubridora en cuello rib 1x1 reactivo.
            </div>
          </div>
        </div>

        <TechnicalSheetThermalSection
          item={item}
          chestCm={chestCm}
          lengthCm={lengthCm}
          curingTemp={curingTemp}
          mainPressTime={mainPressTime}
          postPressTime={postPressTime}
          pressureSpec={pressureSpec}
        />

        {(item.deliveryDistrict || item.shalomAgencyAddress) && (
          <div className="p-3 border border-[#e5e5e5] bg-[#fafafa] rounded-xl text-xs space-y-1">
            <span className="text-[10px] font-mono uppercase tracking-widest font-bold text-[#9A7634] block">
              DESPACHO (LUNES A SÁBADO)
            </span>
            {item.deliveryMode === 'SHALOM' ? (
              <p className="text-neutral-800">
                <strong>Agencia Shalom (pago en destino):</strong> {item.shalomAgencyAddress} — Destinatario:{' '}
                {item.recipientFullName} · DNI {item.recipientDni} · Cel. {item.recipientPhone}
              </p>
            ) : (
              <p className="text-neutral-800">
                <strong>Motorizado Lima (S/ 12):</strong> {item.deliveryDistrict} — {item.deliveryAddress}
                {item.deliveryReference ? ` (Ref.: ${item.deliveryReference})` : ''}
              </p>
            )}
          </div>
        )}

        {/* Modal Action Footer */}
        <div className="no-print pt-2 border-t border-[#e8e8e8] flex flex-col sm:flex-row items-center justify-between gap-3">
          <span className="text-[11px] text-neutral-500 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>Formato optimizado para una sola página A4 de Taller (@media print).</span>
          </span>

          <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
            <button
              type="button"
              onClick={onClose}
              className="btn-dawn-secondary px-5 py-2.5 text-xs font-bold uppercase tracking-wider cursor-pointer"
            >
              Cerrar
            </button>
            <button
              type="button"
              onClick={handlePrint}
              className="btn-dawn-primary px-6 py-2.5 text-xs font-bold uppercase tracking-wider inline-flex items-center gap-2 cursor-pointer shadow-sm"
            >
              <Printer className="w-4 h-4 text-amber-300" />
              <span>Imprimir Ficha Técnica</span>
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
};
