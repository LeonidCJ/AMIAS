'use client';

import React, { useState } from 'react';
import { Plus, Edit3, Trash2, Check, X } from 'lucide-react';
import { MasterSizeDto, masterDataApi } from '../../../lib/api';
import { getErrorMessage } from '../../../lib/utils/error-message';
import type { DeleteConfirmationRequest } from './TextileAttributesCrudPanel';

interface SizesCrudCardProps {
  authToken: string;
  sizes: MasterSizeDto[];
  onRefresh: () => Promise<void>;
  onNotify: (msg: { type: 'success' | 'error'; text: string }) => void;
  onRequestDelete: (req: DeleteConfirmationRequest) => void;
}

export const SizesCrudCard: React.FC<SizesCrudCardProps> = ({
  authToken,
  sizes,
  onRefresh,
  onNotify,
  onRequestDelete,
}) => {
  const [showNew, setShowNew] = useState(false);
  const [label, setLabel] = useState('');
  const [chestCm, setChestCm] = useState(60);
  const [lengthCm, setLengthCm] = useState(74);
  const [shoulderCm, setShoulderCm] = useState(23);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editLabel, setEditLabel] = useState('');
  const [editChest, setEditChest] = useState(60);
  const [editLength, setEditLength] = useState(74);
  const [editShoulder, setEditShoulder] = useState(23);
  const [busy, setBusy] = useState(false);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanLabel = label.trim().toUpperCase();
    if (!cleanLabel) {
      onNotify({ type: 'error', text: 'Ingresa una etiqueta válida para la talla.' });
      return;
    }
    try {
      setBusy(true);
      await masterDataApi.createSize(
        { label: cleanLabel, chestCm: Number(chestCm), lengthCm: Number(lengthCm), shoulderCm: Number(shoulderCm) },
        authToken,
      );
      setLabel('');
      setShowNew(false);
      onNotify({ type: 'success', text: 'Talla creada correctamente.' });
      await onRefresh();
    } catch (err: unknown) {
      onNotify({ type: 'error', text: getErrorMessage(err, 'No se pudo crear la talla.') });
    } finally {
      setBusy(false);
    }
  };

  const handleSave = async (id: string) => {
    try {
      setBusy(true);
      await masterDataApi.updateSize(
        id,
        { label: editLabel.trim().toUpperCase(), chestCm: Number(editChest), lengthCm: Number(editLength), shoulderCm: Number(editShoulder) },
        authToken,
      );
      setEditingId(null);
      onNotify({ type: 'success', text: 'Medidas de talla actualizadas.' });
      await onRefresh();
    } catch (err: unknown) {
      onNotify({ type: 'error', text: getErrorMessage(err, 'Error al actualizar talla.') });
    } finally {
      setBusy(false);
    }
  };

  const requestDelete = (s: MasterSizeDto) => {
    onRequestDelete({
      title: `¿Eliminar la talla "${s.label}"?`,
      description: 'Se eliminará permanentemente de la matriz de tallas del taller y de la tienda. Esta acción no se puede deshacer.',
      confirmLabel: 'Eliminar talla',
      onConfirm: async () => {
        try {
          setBusy(true);
          await masterDataApi.deleteSize(s.id, authToken);
          onNotify({ type: 'success', text: `Talla '${s.label}' eliminada.` });
          await onRefresh();
        } catch (err: unknown) {
          onNotify({ type: 'error', text: getErrorMessage(err, 'La talla tiene registros asociados.') });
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
          Medidas anatómicas oficiales en centímetros empleadas en ficha técnica y moldes de corte.
        </p>
        <button
          type="button"
          onClick={() => setShowNew((v) => !v)}
          className="btn-dawn-primary w-full sm:w-auto justify-center px-4 py-2 text-xs font-bold uppercase tracking-wider inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
        >
          {showNew ? <X className="w-3.5 h-3.5 text-amber-300" /> : <Plus className="w-3.5 h-3.5 text-amber-300" />}
          <span>{showNew ? 'Cerrar' : 'Nueva Talla'}</span>
        </button>
      </div>

      {showNew && (
        <form onSubmit={handleCreate} className="p-4 rounded-2xl bg-[#fafafa] border border-[#e5e5e5] flex flex-wrap items-end gap-3 text-xs">
          <div>
            <label className="text-[10px] font-bold uppercase text-neutral-500 block mb-1">Talla *</label>
            <input required value={label} onChange={(e) => setLabel(e.target.value)} placeholder="XXL" className="w-20 px-3 py-2 border border-[#ccc] rounded-xl bg-white font-mono uppercase" />
          </div>
          <div>
            <label className="text-[10px] font-bold uppercase text-neutral-500 block mb-1">Pecho (cm)</label>
            <input type="number" min={1} required value={chestCm} onChange={(e) => setChestCm(Number(e.target.value))} className="w-24 px-3 py-2 border border-[#ccc] rounded-xl bg-white font-mono" />
          </div>
          <div>
            <label className="text-[10px] font-bold uppercase text-neutral-500 block mb-1">Largo (cm)</label>
            <input type="number" min={1} required value={lengthCm} onChange={(e) => setLengthCm(Number(e.target.value))} className="w-24 px-3 py-2 border border-[#ccc] rounded-xl bg-white font-mono" />
          </div>
          <div>
            <label className="text-[10px] font-bold uppercase text-neutral-500 block mb-1">Hombro (cm)</label>
            <input type="number" min={1} required value={shoulderCm} onChange={(e) => setShoulderCm(Number(e.target.value))} className="w-24 px-3 py-2 border border-[#ccc] rounded-xl bg-white font-mono" />
          </div>
          <button disabled={busy} type="submit" className="h-9 px-4 rounded-xl bg-[#121212] text-white font-bold uppercase text-[11px] cursor-pointer disabled:opacity-50">
            Guardar Talla
          </button>
        </form>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {sizes.map((s) => {
          const isEditing = editingId === s.id;
          return (
            <div key={s.id} className="p-4 rounded-2xl border border-[#e8e8e8] bg-white flex items-center justify-between gap-3">
              {isEditing ? (
                <div className="flex flex-wrap items-center gap-1.5 flex-1 text-xs">
                  <input value={editLabel} onChange={(e) => setEditLabel(e.target.value)} className="px-2 py-1 border border-[#ccc] rounded-lg w-14 font-mono uppercase" />
                  <input type="number" min={1} value={editChest} onChange={(e) => setEditChest(Number(e.target.value))} className="px-2 py-1 border border-[#ccc] rounded-lg w-14 font-mono" />
                  <input type="number" min={1} value={editLength} onChange={(e) => setEditLength(Number(e.target.value))} className="px-2 py-1 border border-[#ccc] rounded-lg w-14 font-mono" />
                  <input type="number" min={1} value={editShoulder} onChange={(e) => setEditShoulder(Number(e.target.value))} className="px-2 py-1 border border-[#ccc] rounded-lg w-14 font-mono" />
                </div>
              ) : (
                <div className="flex items-center gap-3">
                  <span className="px-2.5 py-1 rounded-lg bg-[#121212] text-white text-xs font-mono font-bold">{s.label}</span>
                  <span className="text-xs font-mono text-neutral-600">{s.chestCm}×{s.lengthCm} cm · Hombro {s.shoulderCm} cm</span>
                </div>
              )}
              <div className="flex items-center gap-1">
                {isEditing ? (
                  <>
                    <button type="button" disabled={busy} onClick={() => handleSave(s.id)} className="p-1.5 text-emerald-700 hover:bg-emerald-50 rounded-lg cursor-pointer"><Check className="w-4 h-4" /></button>
                    <button type="button" onClick={() => setEditingId(null)} className="p-1.5 text-neutral-500 hover:bg-neutral-100 rounded-lg cursor-pointer"><X className="w-4 h-4" /></button>
                  </>
                ) : (
                  <>
                    <button type="button" onClick={() => { setEditingId(s.id); setEditLabel(s.label); setEditChest(s.chestCm); setEditLength(s.lengthCm); setEditShoulder(s.shoulderCm); }} className="p-1.5 text-neutral-600 hover:bg-neutral-100 rounded-lg cursor-pointer"><Edit3 className="w-4 h-4" /></button>
                    <button type="button" disabled={busy} onClick={() => requestDelete(s)} aria-label={`Eliminar talla ${s.label}`} className="p-1.5 text-neutral-400 hover:text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"><Trash2 className="w-4 h-4" /></button>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
