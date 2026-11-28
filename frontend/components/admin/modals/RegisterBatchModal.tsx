'use client';

import React, { useEffect, useState } from 'react';
import { X, Layers, AlertCircle, PackagePlus, Zap } from 'lucide-react';
import { inventoryApi } from '../../../lib/api';
import { BatchLineItemsEditor } from '../../../features/inventory/components/BatchLineItemsEditor';
import {
  CutOption,
  ColorOption,
  SizeOption,
  BatchLineFormItem,
  PrefilledBatchData,
  generateDefaultBatchCode,
  findDuplicateLineIndices,
  validateBatchSubmission,
} from '../../../features/inventory/types/batch.types';

export type { CutOption, ColorOption, SizeOption, BatchLineFormItem, PrefilledBatchData };

export interface RegisterBatchModalProps {
  authToken: string;
  apiBase: string;
  initialBatchData?: PrefilledBatchData | null;
  initialData?: PrefilledBatchData | null;
  onSuccess: (message: string) => void;
  onClose: () => void;
}

export const RegisterBatchModal: React.FC<RegisterBatchModalProps> = ({
  authToken,
  initialBatchData,
  initialData,
  onSuccess,
  onClose,
}) => {
  const activePrefill = initialData ?? initialBatchData ?? null;
  const [cuts, setCuts] = useState<CutOption[]>([]);
  const [colors, setColors] = useState<ColorOption[]>([]);
  const [sizes, setSizes] = useState<SizeOption[]>([]);
  const [loadingParams, setLoadingParams] = useState(true);
  const [batchNumber, setBatchNumber] = useState(() => activePrefill?.batchNumber || generateDefaultBatchCode());
  const [supplier, setSupplier] = useState(() => activePrefill?.supplier || 'Hilandería Textil Lima S.A.C.');
  const [notes, setNotes] = useState(() => activePrefill?.notes || '');
  const [items, setItems] = useState<BatchLineFormItem[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function fetchParameters() {
      try {
        setLoadingParams(true);
        const { cuts: cutsData, colors: colorsData, sizes: sizesData } = await inventoryApi.getParameters();
        if (cancelled) return;
        setCuts(cutsData);
        setColors(colorsData);
        setSizes(sizesData);

        if (activePrefill && activePrefill.items.length > 0) {
          const validPrefillItems = activePrefill.items.filter(
            (prefill) => Math.max(0, Math.trunc(Number(prefill.quantity))) > 0,
          );
          setBatchNumber(activePrefill.batchNumber);
          setNotes(activePrefill.notes);
          if (activePrefill.supplier) setSupplier(activePrefill.supplier);
          setItems(
            validPrefillItems.map((prefill, idx) => ({
              rowKey: `row-prefill-${Date.now()}-${idx}`,
              cutId: activePrefill.cutId || prefill.cutId,
              colorId: activePrefill.colorId || prefill.colorId,
              sizeId: prefill.sizeId,
              quantity: Math.max(1, Math.trunc(Number(prefill.quantity))),
            })),
          );
        } else if (cutsData[0] && colorsData[0] && sizesData[0]) {
          setItems([{ rowKey: `row-${Date.now()}-0`, cutId: cutsData[0].id, colorId: colorsData[0].id, sizeId: sizesData[0].id, quantity: 25 }]);
        }
      } catch {
        if (!cancelled) setErrorMsg('No se pudieron cargar los parámetros textiles maestros.');
      } finally {
        if (!cancelled) setLoadingParams(false);
      }
    }
    fetchParameters();
    return () => { cancelled = true; };
  }, [activePrefill]);

  const handleAddLine = () => {
    setErrorMsg(null);
    const defaultCutId = activePrefill?.cutId || cuts[0]?.id || '';
    const defaultColorId = activePrefill?.colorId || colors[0]?.id || '';
    const usedSizes = new Set(items.filter((i) => i.cutId === defaultCutId && i.colorId === defaultColorId).map((i) => i.sizeId));
    const availableSize = sizes.find((s) => !usedSizes.has(s.id)) || sizes[0];
    setItems((prev) => [...prev, { rowKey: `row-${Date.now()}-${prev.length}`, cutId: defaultCutId, colorId: defaultColorId, sizeId: availableSize?.id || '', quantity: 20 }]);
  };

  const handleRemoveLine = (rowKey: string) => {
    setErrorMsg(null);
    if (items.length <= 1) return;
    setItems((prev) => prev.filter((item) => item.rowKey !== rowKey));
  };

  const handleLineChange = (
    rowKey: string,
    field: 'cutId' | 'colorId' | 'sizeId' | 'quantity',
    value: string | number,
  ) => {
    setErrorMsg(null);
    setItems((prev) => prev.map((item) => (item.rowKey === rowKey ? { ...item, [field]: value } : item)));
  };

  const duplicateIndices = findDuplicateLineIndices(items);
  const totalBatchUnits = items.reduce(
    (acc, i) => acc + (Number.isFinite(Number(i.quantity)) && Number(i.quantity) > 0 ? Math.trunc(Number(i.quantity)) : 0),
    0,
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const cleanBatch = batchNumber.trim().toUpperCase();
    const cleanSupplier = supplier.trim();
    const validationError = validateBatchSubmission(cleanBatch, cleanSupplier, items, duplicateIndices);
    if (validationError) {
      setErrorMsg(validationError);
      return;
    }

    try {
      setSubmitting(true);
      const token = authToken || (typeof window !== 'undefined' ? localStorage.getItem('access_token') || '' : '');
      const data = await inventoryApi.registerBatchInflow(
        {
          batchNumber: cleanBatch,
          supplier: cleanSupplier,
          notes: notes.trim() || undefined,
          items: items.map((line) => ({
            cutId: line.cutId,
            colorId: line.colorId,
            sizeId: line.sizeId,
            quantity: Math.trunc(Number(line.quantity)),
          })),
        },
        token,
      );

      await Promise.all([
        inventoryApi.getStockMonitor().catch(() => null),
        activePrefill?.concertEventId
          ? inventoryApi
              .getConcertDeficitPrediction(
                activePrefill.concertEventId,
                { cutId: activePrefill.cutId, colorId: activePrefill.colorId },
                token,
              )
              .catch(() => null)
          : Promise.resolve(null),
      ]);

      onSuccess(
        data.message ||
          `¡Sincronización de inventario exitosa! Lote ${cleanBatch} registrado (+${totalBatchUnits} prendas lisas sumadas y déficit actualizado).`,
      );
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || 'Error de conexión al registrar el lote.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-[2px] z-50 flex items-center justify-center p-4 font-sans overflow-y-auto">
      <div className="bg-white border-2 border-[#121212] rounded-3xl w-full max-w-3xl p-6 sm:p-8 relative space-y-6 shadow-2xl max-h-[92vh] overflow-y-auto">
        <button type="button" onClick={onClose} className="absolute top-6 right-6 text-neutral-400 hover:text-neutral-950 cursor-pointer p-1" title="Cerrar modal">
          <X className="w-5 h-5" />
        </button>

        <div className="border-b border-[#e8e8e8] pb-4">
          <span className="text-[10px] font-mono uppercase tracking-widest text-neutral-400 font-bold block">
            TRANSACCIÓN ATÓMICA ACID • RECEPCIÓN DE ALMACÉN
          </span>
          <h2 className="text-xl sm:text-2xl font-extrabold uppercase tracking-tight text-[#121212] flex items-center gap-2 mt-1">
            <PackagePlus className="w-5 h-5 text-neutral-900" />
            Registrar Ingreso de Lote de Telas
          </h2>
          <p className="text-xs text-neutral-500 mt-1">
            Cada ítem recibido incrementa atómicamente el stock físico por SKU y genera trazabilidad de auditoría.
          </p>
        </div>

        {activePrefill && (
          <div className="p-3.5 bg-amber-50 border border-amber-300 rounded-2xl text-amber-900 text-xs font-semibold flex items-center gap-2.5">
            <Zap className="w-4 h-4 text-amber-600 shrink-0" />
            <span>
              <strong>Auto-relleno Activo:</strong> Se han precargado únicamente las tallas con déficit proyectado ({activePrefill.items.length} SKU por reabastecer).
            </span>
          </div>
        )}

        {errorMsg && (
          <div className="p-3.5 bg-red-50 border border-red-300 rounded-2xl text-red-800 text-xs font-semibold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {loadingParams ? (
          <div className="py-12 text-center text-xs font-semibold uppercase tracking-widest text-neutral-400">
            Cargando selectores de cortes, colores reactivos y tallas...
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 bg-[#fafafa] p-4 rounded-2xl border border-[#e8e8e8]">
              <div className="sm:col-span-4 space-y-1">
                <label className="block text-[10px] uppercase tracking-wider font-bold text-neutral-700">Código de Lote *</label>
                <input
                  type="text"
                  required
                  value={batchNumber}
                  onChange={(e) => setBatchNumber(e.target.value.toUpperCase())}
                  placeholder="LOTE-DEF-EVENTO-20261109"
                  className="w-full px-3 py-2.5 border border-[#cccccc] rounded-xl bg-white text-xs font-mono font-bold uppercase focus:outline-none focus:border-[#121212]"
                />
              </div>
              <div className="sm:col-span-4 space-y-1">
                <label className="block text-[10px] uppercase tracking-wider font-bold text-neutral-700">Proveedor Textil *</label>
                <input
                  type="text"
                  required
                  value={supplier}
                  onChange={(e) => setSupplier(e.target.value)}
                  placeholder="Ej. Hilandería Textil Lima S.A.C."
                  className="w-full px-3 py-2.5 border border-[#cccccc] rounded-xl bg-white text-xs font-semibold focus:outline-none focus:border-[#121212]"
                />
              </div>
              <div className="sm:col-span-4 space-y-1">
                <label className="block text-[10px] uppercase tracking-wider font-bold text-neutral-700">Guía / Observación</label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Opcional"
                  className="w-full px-3 py-2.5 border border-[#cccccc] rounded-xl bg-white text-xs focus:outline-none focus:border-[#121212]"
                />
              </div>
            </div>

            <BatchLineItemsEditor
              items={items}
              cuts={cuts}
              colors={colors}
              sizes={sizes}
              duplicateIndices={duplicateIndices}
              onAddLine={handleAddLine}
              onRemoveLine={handleRemoveLine}
              onLineChange={handleLineChange}
            />

            <div className="pt-4 border-t border-[#e8e8e8] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="px-3.5 py-2 bg-neutral-100 border border-neutral-200 rounded-xl font-mono text-xs">
                  <span className="text-neutral-500">Total a incrementar: </span>
                  <strong className="text-[#121212] font-extrabold">+{totalBatchUnits} unidades</strong>{' '}
                  <span className="text-neutral-400">({items.length} SKU)</span>
                </div>
                {duplicateIndices.size > 0 && (
                  <span className="text-[11px] font-bold text-red-600">Corrige las líneas duplicadas antes de confirmar.</span>
                )}
              </div>
              <div className="flex items-center justify-end gap-3">
                <button type="button" onClick={onClose} className="btn-dawn-secondary px-5 py-2.5 text-xs font-bold uppercase tracking-wider cursor-pointer">
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={submitting || duplicateIndices.size > 0 || totalBatchUnits <= 0}
                  className="btn-dawn-primary px-6 py-2.5 text-xs font-bold uppercase tracking-wider inline-flex items-center gap-2 cursor-pointer active:scale-95 disabled:opacity-50"
                >
                  <Layers className="w-4 h-4 text-amber-300" />
                  <span>{submitting ? 'Sincronizando Inventario...' : 'Confirmar e Incrementar Stock'}</span>
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
