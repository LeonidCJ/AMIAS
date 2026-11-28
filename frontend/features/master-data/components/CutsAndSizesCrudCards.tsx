'use client';

import React, { useState } from 'react';
import { Plus, Edit3, Trash2, Check, X } from 'lucide-react';
import { MasterCutDto, MasterSizeDto, masterDataApi } from '../../../lib/api';
import { formatCurrencyPEN } from '../../../lib/utils/format-currency';

interface CutsCrudCardProps {
  authToken: string; cuts: MasterCutDto[]; onRefresh: () => Promise<void>;
  onNotify: (msg: { type: 'success' | 'error'; text: string }) => void;
}

export const CutsCrudCard: React.FC<CutsCrudCardProps> = ({ authToken, cuts, onRefresh, onNotify }) => {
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
    } catch (err: any) {
      onNotify({ type: 'error', text: err.message || 'No se pudo crear la silueta.' });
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
    } catch (err: any) {
      onNotify({ type: 'error', text: err.message || 'Error al actualizar silueta.' });
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (cut: MasterCutDto) => {
    try {
      setBusy(true);
      await masterDataApi.deleteCut(cut.id, authToken);
      onNotify({ type: 'success', text: `Silueta '${cut.name}' eliminada.` });
      await onRefresh();
    } catch (err: any) {
      onNotify({ type: 'error', text: err.message || 'La silueta tiene prendas o stock vinculado.' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="bg-[#fafafa] border border-[#e8e8e8] rounded-2xl p-3.5 sm:px-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <p className="text-xs text-neutral-600">
          El precio base DTF por silueta se suma automáticamente a la zona elegida en <strong className="text-[#121212]">Personalizados</strong>.
        </p>
        <button
          type="button"
          onClick={() => setShowNew((v) => !v)}
          className="btn-dawn-primary px-4 py-2 text-xs font-bold uppercase tracking-wider inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 self-start sm:self-center"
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
                        <button type="button" disabled={busy} onClick={() => handleDelete(c)} className="p-1.5 text-neutral-400 hover:text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"><Trash2 className="w-4 h-4" /></button>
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
  );
};

interface SizesCrudCardProps {
  authToken: string; sizes: MasterSizeDto[]; onRefresh: () => Promise<void>;
  onNotify: (msg: { type: 'success' | 'error'; text: string }) => void;
}

export const SizesCrudCard: React.FC<SizesCrudCardProps> = ({ authToken, sizes, onRefresh, onNotify }) => {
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
      await masterDataApi.createSize({ label: cleanLabel, chestCm: Number(chestCm), lengthCm: Number(lengthCm), shoulderCm: Number(shoulderCm) }, authToken);
      setLabel('');
      setShowNew(false);
      onNotify({ type: 'success', text: 'Talla creada correctamente.' });
      await onRefresh();
    } catch (err: any) {
      onNotify({ type: 'error', text: err.message || 'No se pudo crear la talla.' });
    } finally {
      setBusy(false);
    }
  };

  const handleSave = async (id: string) => {
    try {
      setBusy(true);
      await masterDataApi.updateSize(id, { label: editLabel.trim().toUpperCase(), chestCm: Number(editChest), lengthCm: Number(editLength), shoulderCm: Number(editShoulder) }, authToken);
      setEditingId(null);
      onNotify({ type: 'success', text: 'Medidas de talla actualizadas.' });
      await onRefresh();
    } catch (err: any) {
      onNotify({ type: 'error', text: err.message || 'Error al actualizar talla.' });
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (s: MasterSizeDto) => {
    try {
      setBusy(true);
      await masterDataApi.deleteSize(s.id, authToken);
      onNotify({ type: 'success', text: `Talla '${s.label}' eliminada.` });
      await onRefresh();
    } catch (err: any) {
      onNotify({ type: 'error', text: err.message || 'La talla tiene registros asociados.' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="bg-[#fafafa] border border-[#e8e8e8] rounded-2xl p-3.5 sm:px-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <p className="text-xs text-neutral-600">
          Medidas anatómicas oficiales en centímetros empleadas en ficha técnica y moldes de corte.
        </p>
        <button
          type="button"
          onClick={() => setShowNew((v) => !v)}
          className="btn-dawn-primary px-4 py-2 text-xs font-bold uppercase tracking-wider inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 self-start sm:self-center"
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
                    <button type="button" disabled={busy} onClick={() => handleDelete(s)} className="p-1.5 text-neutral-400 hover:text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"><Trash2 className="w-4 h-4" /></button>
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
