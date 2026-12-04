'use client';

import React, { useState } from 'react';
import { Plus, Edit3, Trash2, Check, X } from 'lucide-react';
import { MasterColorDto, masterDataApi } from '../../../lib/api';
import { getErrorMessage } from '../../../lib/utils/error-message';
import type { DeleteConfirmationRequest } from './TextileAttributesCrudPanel';

interface ColorsCrudCardProps {
  authToken: string;
  colors: MasterColorDto[];
  onRefresh: () => Promise<void>;
  onNotify: (msg: { type: 'success' | 'error'; text: string }) => void;
  onRequestDelete: (req: DeleteConfirmationRequest) => void;
}

export const ColorsCrudCard: React.FC<ColorsCrudCardProps> = ({
  authToken,
  colors,
  onRefresh,
  onNotify,
  onRequestDelete,
}) => {
  const [showNew, setShowNew] = useState(false);
  const [name, setName] = useState('');
  const [hexCode, setHexCode] = useState('#121212');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editHex, setEditHex] = useState('#121212');
  const [busy, setBusy] = useState(false);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    if (!cleanName) {
      onNotify({ type: 'error', text: 'Ingresa un nombre válido para el color.' });
      return;
    }
    try {
      setBusy(true);
      await masterDataApi.createColor({ name: cleanName, hexCode: hexCode.toUpperCase() }, authToken);
      setName('');
      setShowNew(false);
      onNotify({ type: 'success', text: 'Color reactivo registrado en la paleta.' });
      await onRefresh();
    } catch (err: unknown) {
      onNotify({ type: 'error', text: getErrorMessage(err, 'No se pudo registrar el color.') });
    } finally {
      setBusy(false);
    }
  };

  const handleSave = async (id: string) => {
    try {
      setBusy(true);
      await masterDataApi.updateColor(id, { name: editName.trim(), hexCode: editHex.toUpperCase() }, authToken);
      setEditingId(null);
      onNotify({ type: 'success', text: 'Color actualizado correctamente.' });
      await onRefresh();
    } catch (err: unknown) {
      onNotify({ type: 'error', text: getErrorMessage(err, 'Error al actualizar color.') });
    } finally {
      setBusy(false);
    }
  };

  const requestDelete = (c: MasterColorDto) => {
    onRequestDelete({
      title: `¿Eliminar el color "${c.name}"?`,
      description: 'Se eliminará permanentemente de la paleta textil y del personalizador. Esta acción no se puede deshacer.',
      confirmLabel: 'Eliminar color',
      onConfirm: async () => {
        try {
          setBusy(true);
          await masterDataApi.deleteColor(c.id, authToken);
          onNotify({ type: 'success', text: `Color '${c.name}' eliminado.` });
          await onRefresh();
        } catch (err: unknown) {
          onNotify({ type: 'error', text: getErrorMessage(err, 'El color está en uso.') });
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
          Paleta oficial de algodón reactivo disponible para catálogo, inventario y personalizador.
        </p>
        <button
          type="button"
          onClick={() => setShowNew((v) => !v)}
          className="btn-dawn-primary w-full sm:w-auto justify-center px-4 py-2 text-xs font-bold uppercase tracking-wider inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
        >
          {showNew ? <X className="w-3.5 h-3.5 text-amber-300" /> : <Plus className="w-3.5 h-3.5 text-amber-300" />}
          <span>{showNew ? 'Cerrar' : 'Nuevo Color'}</span>
        </button>
      </div>

      {showNew && (
        <form onSubmit={handleCreate} className="p-4 rounded-2xl bg-[#fafafa] border border-[#e5e5e5] flex flex-wrap items-end gap-3 text-xs">
          <div className="flex-1 min-w-[180px]">
            <label className="text-[10px] font-bold uppercase text-neutral-500 block mb-1">Nombre del Color *</label>
            <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Ej. Verde Militar Reactivo" className="w-full px-3 py-2 border border-[#ccc] rounded-xl bg-white" />
          </div>
          <div>
            <label className="text-[10px] font-bold uppercase text-neutral-500 block mb-1">Tono Hex *</label>
            <div className="flex items-center gap-2">
              <input type="color" value={hexCode} onChange={(e) => setHexCode(e.target.value)} className="w-9 h-9 rounded-lg border border-[#ccc] cursor-pointer bg-white p-0.5" />
              <input required value={hexCode} onChange={(e) => setHexCode(e.target.value)} pattern="^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$" className="w-24 px-2.5 py-2 border border-[#ccc] rounded-xl bg-white font-mono uppercase" />
            </div>
          </div>
          <button disabled={busy} type="submit" className="h-9 px-4 rounded-xl bg-[#121212] text-white font-bold uppercase text-[11px] cursor-pointer disabled:opacity-50">
            Guardar Color
          </button>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {colors.map((c) => {
          const isEditing = editingId === c.id;
          return (
            <div key={c.id} className="p-4 rounded-2xl border border-[#e8e8e8] bg-white flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <span className="w-8 h-8 rounded-full border border-neutral-300 shrink-0 shadow-2xs" style={{ backgroundColor: isEditing ? editHex : c.hexCode }} />
                {isEditing ? (
                  <div className="flex flex-wrap items-center gap-2 flex-1">
                    <input value={editName} onChange={(e) => setEditName(e.target.value)} className="px-2.5 py-1.5 border border-[#ccc] rounded-lg text-xs flex-1 min-w-[120px]" />
                    <input value={editHex} onChange={(e) => setEditHex(e.target.value)} className="px-2 py-1.5 border border-[#ccc] rounded-lg text-xs font-mono w-20 uppercase" />
                  </div>
                ) : (
                  <div className="min-w-0">
                    <strong className="text-xs font-bold text-[#121212] block truncate">{c.name}</strong>
                    <span className="text-[11px] font-mono text-neutral-400 uppercase">{c.hexCode}</span>
                  </div>
                )}
              </div>
              <div className="flex items-center gap-1 shrink-0">
                {isEditing ? (
                  <>
                    <button type="button" disabled={busy} onClick={() => handleSave(c.id)} className="p-1.5 text-emerald-700 hover:bg-emerald-50 rounded-lg cursor-pointer"><Check className="w-4 h-4" /></button>
                    <button type="button" onClick={() => setEditingId(null)} className="p-1.5 text-neutral-500 hover:bg-neutral-100 rounded-lg cursor-pointer"><X className="w-4 h-4" /></button>
                  </>
                ) : (
                  <>
                    <button type="button" onClick={() => { setEditingId(c.id); setEditName(c.name); setEditHex(c.hexCode); }} className="p-1.5 text-neutral-600 hover:bg-neutral-100 rounded-lg cursor-pointer"><Edit3 className="w-4 h-4" /></button>
                    <button type="button" disabled={busy} onClick={() => requestDelete(c)} aria-label={`Eliminar color ${c.name}`} className="p-1.5 text-neutral-400 hover:text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"><Trash2 className="w-4 h-4" /></button>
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
