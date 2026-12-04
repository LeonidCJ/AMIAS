'use client';

import React, { useState } from 'react';
import { Plus, Edit3, Trash2, Check, X } from 'lucide-react';
import { MasterCutDto, masterDataApi } from '../../../lib/api';
import { formatCurrencyPEN } from '../../../lib/utils/format-currency';
import { getErrorMessage } from '../../../lib/utils/error-message';
import type { DeleteConfirmationRequest } from './TextileAttributesCrudPanel';
export { SizesCrudCard } from './SizesCrudCard';

interface CutsCrudCardProps {
  authToken: string;
  cuts: MasterCutDto[];
  onRefresh: () => Promise<void>;
  onNotify: (msg: { type: 'success' | 'error'; text: string }) => void;
  onRequestDelete: (req: DeleteConfirmationRequest) => void;
}

export const CutsCrudCard: React.FC<CutsCrudCardProps> = ({
  authToken,
  cuts,
  onRefresh,
  onNotify,
  onRequestDelete,
}) => {
  const [showNew, setShowNew] = useState(false);
  const [name, setName] = useState('');
  const [gsm, setGsm] = useState(240);
  const [basePrice, setBasePrice] = useState(69);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editGsm, setEditGsm] = useState(240);
  const [editPrice, setEditPrice] = useState(55);
  const [busy, setBusy] = useState(false);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    if (!cleanName) {
      onNotify({ type: 'error', text: 'Ingresa un nombre válido para la silueta.' });
      return;
    }
    try {
      setBusy(true);
      await masterDataApi.createCut({ name: cleanName, grammageGsm: Number(gsm), basePrice: Number(basePrice) }, authToken);
      setName('');
      setShowNew(false);
      onNotify({ type: 'success', text: 'Silueta textil creada correctamente.' });
      await onRefresh();
    } catch (err: unknown) {
      onNotify({ type: 'error', text: getErrorMessage(err, 'No se pudo crear la silueta.') });
    } finally {
      setBusy(false);
    }
  };

  const handleSave = async (id: string) => {
    try {
      setBusy(true);
      await masterDataApi.updateCut(id, { name: editName.trim(), grammageGsm: Number(editGsm), basePrice: Number(editPrice) }, authToken);
      setEditingId(null);
      onNotify({ type: 'success', text: 'Silueta y precio base actualizados.' });
      await onRefresh();
    } catch (err: unknown) {
      onNotify({ type: 'error', text: getErrorMessage(err, 'Error al actualizar silueta.') });
    } finally {
      setBusy(false);
    }
  };

  const requestDelete = (cut: MasterCutDto) => {
    onRequestDelete({
      title: `¿Eliminar la silueta "${cut.name}"?`,
      description: 'Se eliminará permanentemente de los parámetros textiles y de las opciones de Personalizados. Esta acción no se puede deshacer.',
      confirmLabel: 'Eliminar silueta',
      onConfirm: async () => {
        try {
          setBusy(true);
          await masterDataApi.deleteCut(cut.id, authToken);
          onNotify({ type: 'success', text: `Silueta '${cut.name}' eliminada.` });
          await onRefresh();
        } catch (err: unknown) {
          onNotify({ type: 'error', text: getErrorMessage(err, 'La silueta tiene prendas o stock vinculado.') });
        } finally {
          setBusy(false);
        }
      },
    });
  };

  return (
    <div className="space-y-4">
      <div className="bg-[#fafafa] border border-[#e8e8e8] rounded-2xl p-3.5 sm:px-4 flex flex-col items-center text-center sm:flex-row sm:items-center sm:text-left justify-between gap-3">
        <p className="text-xs text-neutral-600">
          El precio base DTF por silueta se suma automáticamente a la zona elegida en <strong className="text-[#121212]">Personalizados</strong>.
        </p>
        <button
          type="button"
          onClick={() => setShowNew((v) => !v)}
          className="btn-dawn-primary w-full sm:w-auto justify-center px-4 py-2 text-xs font-bold uppercase tracking-wider inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
        >
          {showNew ? <X className="w-3.5 h-3.5 text-amber-300" /> : <Plus className="w-3.5 h-3.5 text-amber-300" />}
          <span>{showNew ? 'Cerrar' : 'Nueva Silueta'}</span>
        </button>
      </div>

      {showNew && (
        <form onSubmit={handleCreate} className="p-4 rounded-2xl bg-[#fafafa] border border-[#e5e5e5] flex flex-wrap items-end gap-3 text-xs">
          <div className="flex-1 min-w-[200px]">
            <label className="text-[10px] font-bold uppercase text-neutral-500 block mb-1">Nombre Silueta / Corte *</label>
            <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Ej. Jersey Algodón 20/1 Boxy" className="w-full px-3 py-2 border border-[#ccc] rounded-xl bg-white" />
          </div>
          <div>
            <label className="text-[10px] font-bold uppercase text-neutral-500 block mb-1">Gramaje (GSM) *</label>
            <input type="number" min={50} required value={gsm} onChange={(e) => setGsm(Number(e.target.value))} className="w-24 px-3 py-2 border border-[#ccc] rounded-xl bg-white font-mono" />
          </div>
          <div>
            <label className="text-[10px] font-bold uppercase text-neutral-500 block mb-1">Precio Base DTF (S/) *</label>
            <input type="number" step="0.50" min={1} required value={basePrice} onChange={(e) => setBasePrice(Number(e.target.value))} className="w-28 px-3 py-2 border border-[#ccc] rounded-xl bg-white font-mono" />
          </div>
          <button disabled={busy} type="submit" className="h-9 px-4 rounded-xl bg-[#121212] text-white font-bold uppercase text-[11px] cursor-pointer disabled:opacity-50">
            Guardar Silueta
          </button>
        </form>
      )}

      <div className="border border-[#e8e8e8] rounded-2xl overflow-hidden shadow-xs bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-[#121212] text-white text-[10px] uppercase tracking-wider font-bold">
              <tr>
                <th className="py-3 px-4">Silueta / Corte</th>
                <th className="py-3 px-4">Densidad</th>
                <th className="py-3 px-4">Base DTF</th>
                <th className="py-3 px-4 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f0f0f0]">
              {cuts.map((c) => {
                const isEditing = editingId === c.id;
                return (
                  <tr key={c.id} className="hover:bg-[#fafafa]/80">
                    <td className="py-3.5 px-4 font-bold text-[#121212]">
                      {isEditing ? <input value={editName} onChange={(e) => setEditName(e.target.value)} className="px-2.5 py-1.5 border border-[#ccc] rounded-lg w-full" /> : c.name}
                    </td>
                    <td className="py-3.5 px-4 font-mono">
                      {isEditing ? <input type="number" min={50} value={editGsm} onChange={(e) => setEditGsm(Number(e.target.value))} className="px-2 py-1.5 border border-[#ccc] rounded-lg w-20" /> : `${c.grammageGsm}g GSM`}
                    </td>
                    <td className="py-3.5 px-4 font-mono font-bold text-[#121212]">
                      {isEditing ? <input type="number" step="0.50" min={1} value={editPrice} onChange={(e) => setEditPrice(Number(e.target.value))} className="px-2 py-1.5 border border-[#ccc] rounded-lg w-24" /> : formatCurrencyPEN(c.basePrice)}
                    </td>
                    <td className="py-3.5 px-4 text-right space-x-1 whitespace-nowrap">
                      {isEditing ? (
                        <>
                          <button type="button" disabled={busy} onClick={() => handleSave(c.id)} className="p-1.5 text-emerald-700 hover:bg-emerald-50 rounded-lg cursor-pointer"><Check className="w-4 h-4" /></button>
                          <button type="button" onClick={() => setEditingId(null)} className="p-1.5 text-neutral-500 hover:bg-neutral-100 rounded-lg cursor-pointer"><X className="w-4 h-4" /></button>
                        </>
                      ) : (
                        <>
                          <button type="button" onClick={() => { setEditingId(c.id); setEditName(c.name); setEditGsm(c.grammageGsm); setEditPrice(c.basePrice); }} className="p-1.5 text-neutral-600 hover:bg-neutral-100 rounded-lg cursor-pointer"><Edit3 className="w-4 h-4" /></button>
                          <button type="button" disabled={busy} onClick={() => requestDelete(c)} aria-label={`Eliminar silueta ${c.name}`} className="p-1.5 text-neutral-400 hover:text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"><Trash2 className="w-4 h-4" /></button>
                        </>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
