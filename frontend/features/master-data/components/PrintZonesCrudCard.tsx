'use client';

import React, { useState } from 'react';
import { Edit3, Plus, Check, X, Trash2 } from 'lucide-react';
import { MasterPrintZoneDto, masterDataApi } from '../../../lib/api';
import { formatCurrencyPEN } from '../../../lib/utils/format-currency';
import { getErrorMessage } from '../../../lib/utils/error-message';
import type { DeleteConfirmationRequest } from './TextileAttributesCrudPanel';

interface PrintZonesCrudCardProps {
  authToken: string;
  zones: MasterPrintZoneDto[];
  onRefresh: () => Promise<void>;
  onNotify: (msg: { type: 'success' | 'error'; text: string }) => void;
  onRequestDelete: (req: DeleteConfirmationRequest) => void;
}

export const PrintZonesCrudCard: React.FC<PrintZonesCrudCardProps> = ({
  authToken,
  zones,
  onRefresh,
  onNotify,
  onRequestDelete,
}) => {
  const [showNew, setShowNew] = useState(false);
  const [newCode, setNewCode] = useState('');
  const [newLabel, setNewLabel] = useState('');
  const [newDim, setNewDim] = useState('21 × 29.7 cm');
  const [newSide, setNewSide] = useState<'front' | 'back'>('front');
  const [newPrice, setNewPrice] = useState(20);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editLabel, setEditLabel] = useState('');
  const [editDim, setEditDim] = useState('');
  const [editSide, setEditSide] = useState<'front' | 'back'>('front');
  const [editPrice, setEditPrice] = useState(0);
  const [editActive, setEditActive] = useState(true);
  const [busy, setBusy] = useState(false);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setBusy(true);
      await masterDataApi.createPrintZone(
        { code: newCode.trim().toLowerCase(), label: newLabel.trim(), dimensionsCm: newDim.trim(), side: newSide, extraPrice: Number(newPrice) },
        authToken,
      );
      setNewCode('');
      setNewLabel('');
      setShowNew(false);
      onNotify({ type: 'success', text: 'Zona de impresión creada correctamente.' });
      await onRefresh();
    } catch (err: any) {
      onNotify({ type: 'error', text: err.message || 'No se pudo crear la zona.' });
    } finally {
      setBusy(false);
    }
  };

  const startEdit = (z: MasterPrintZoneDto) => {
    setEditingId(z.id);
    setEditLabel(z.label);
    setEditDim(z.dimensionsCm);
    setEditSide(z.side);
    setEditPrice(z.extraPrice);
    setEditActive(z.isActive);
  };

  const handleSaveEdit = async (id: string) => {
    try {
      setBusy(true);
      await masterDataApi.updatePrintZone(
        id,
        { label: editLabel.trim(), dimensionsCm: editDim.trim(), side: editSide, extraPrice: Number(editPrice), isActive: editActive },
        authToken,
      );
      setEditingId(null);
      onNotify({ type: 'success', text: 'Tarifa actualizada y aplicada automáticamente en Personalizados.' });
      await onRefresh();
    } catch (err: any) {
      onNotify({ type: 'error', text: err.message || 'No se pudo actualizar la zona.' });
    } finally {
      setBusy(false);
    }
  };

  const requestDelete = (z: MasterPrintZoneDto) => {
    onRequestDelete({
      title: `¿Eliminar la zona "${z.label}"?`,
      description: 'Esta área de estampado dejará de estar disponible en el personalizador DTF. Esta acción no se puede deshacer.',
      confirmLabel: 'Eliminar zona',
      onConfirm: async () => {
        try {
          setBusy(true);
          await masterDataApi.deletePrintZone(z.id, authToken);
          onNotify({ type: 'success', text: `Zona '${z.label}' eliminada.` });
          await onRefresh();
        } catch (err: unknown) {
          onNotify({ type: 'error', text: getErrorMessage(err, 'No se pudo eliminar la zona.') });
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
          Los recargos por zona y descuentos por volumen (<strong className="text-[#121212]">-10%</strong> desde 10 und · <strong className="text-[#121212]">-15%</strong> desde 25 und) se recalculan automáticamente en <strong className="text-[#121212]">Personalizados</strong>.
        </p>
        <button
          type="button"
          onClick={() => setShowNew((v) => !v)}
          className="btn-dawn-primary w-full sm:w-auto justify-center px-4 py-2 text-xs font-bold uppercase tracking-wider inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
        >
          {showNew ? <X className="w-3.5 h-3.5 text-amber-300" /> : <Plus className="w-3.5 h-3.5 text-amber-300" />}
          <span>{showNew ? 'Cerrar' : 'Nueva Zona'}</span>
        </button>
      </div>

      {showNew && (
        <form onSubmit={handleCreate} className="p-4 rounded-2xl bg-[#fafafa] border border-[#e5e5e5] grid grid-cols-1 sm:grid-cols-6 gap-3 text-xs items-end">
          <div>
            <label className="text-[10px] font-bold uppercase text-neutral-500 block mb-1">Código *</label>
            <input required value={newCode} onChange={(e) => setNewCode(e.target.value)} placeholder="sleeve_left" className="w-full px-3 py-2 border border-[#ccc] rounded-xl bg-white font-mono" />
          </div>
          <div className="sm:col-span-2">
            <label className="text-[10px] font-bold uppercase text-neutral-500 block mb-1">Nombre de Zona *</label>
            <input required value={newLabel} onChange={(e) => setNewLabel(e.target.value)} placeholder="Manga Izquierda" className="w-full px-3 py-2 border border-[#ccc] rounded-xl bg-white" />
          </div>
          <div>
            <label className="text-[10px] font-bold uppercase text-neutral-500 block mb-1">Medidas *</label>
            <input required value={newDim} onChange={(e) => setNewDim(e.target.value)} className="w-full px-3 py-2 border border-[#ccc] rounded-xl bg-white" />
          </div>
          <div>
            <label className="text-[10px] font-bold uppercase text-neutral-500 block mb-1">Cara / Recargo (S/)</label>
            <div className="flex gap-1.5">
              <select value={newSide} onChange={(e) => setNewSide(e.target.value as 'front' | 'back')} className="px-2 py-2 border border-[#ccc] rounded-xl bg-white font-semibold">
                <option value="front">Frente</option>
                <option value="back">Espalda</option>
              </select>
              <input type="number" step="0.50" min="0" required value={newPrice} onChange={(e) => setNewPrice(Number(e.target.value))} className="w-20 px-2 py-2 border border-[#ccc] rounded-xl bg-white font-mono" />
            </div>
          </div>
          <button disabled={busy} type="submit" className="h-9 px-4 rounded-xl bg-[#121212] text-white font-bold uppercase text-[11px] cursor-pointer disabled:opacity-50">
            Guardar
          </button>
        </form>
      )}

      <div className="border border-[#e8e8e8] rounded-2xl overflow-hidden shadow-xs bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-[#121212] text-white text-[10px] uppercase tracking-wider font-bold">
              <tr>
                <th className="py-3 px-4">Zona de Estampado</th>
                <th className="py-3 px-4">Dimensiones</th>
                <th className="py-3 px-4">Ubicación</th>
                <th className="py-3 px-4">Recargo DTF</th>
                <th className="py-3 px-4">Estado</th>
                <th className="py-3 px-4 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f0f0f0]">
              {zones.map((z) => {
                const isEditing = editingId === z.id;
                return (
                  <tr key={z.id} className="hover:bg-[#fafafa]/80">
                    <td className="py-3.5 px-4">
                      {isEditing ? (
                        <input value={editLabel} onChange={(e) => setEditLabel(e.target.value)} className="px-2.5 py-1.5 border border-[#ccc] rounded-lg w-full font-semibold" />
                      ) : (
                        <>
                          <strong className="text-[#121212] block">{z.label}</strong>
                          <span className="text-[10px] font-mono text-neutral-400">{z.code}</span>
                        </>
                      )}
                    </td>
                    <td className="py-3.5 px-4 font-mono">
                      {isEditing ? <input value={editDim} onChange={(e) => setEditDim(e.target.value)} className="px-2.5 py-1.5 border border-[#ccc] rounded-lg w-28" /> : z.dimensionsCm}
                    </td>
                    <td className="py-3.5 px-4">
                      {isEditing ? (
                        <select value={editSide} onChange={(e) => setEditSide(e.target.value as 'front' | 'back')} className="px-2 py-1.5 border border-[#ccc] rounded-lg bg-white">
                          <option value="front">Frente</option>
                          <option value="back">Espalda</option>
                        </select>
                      ) : (
                        <span>{z.side === 'back' ? 'Espalda' : 'Frente'}</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 font-mono font-bold text-[#121212]">
                      {isEditing ? (
                        <input type="number" step="0.50" min="0" value={editPrice} onChange={(e) => setEditPrice(Number(e.target.value))} className="px-2 py-1.5 border border-[#ccc] rounded-lg w-20" />
                      ) : (
                        `+${formatCurrencyPEN(z.extraPrice)}`
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      {isEditing ? (
                        <label className="inline-flex items-center gap-1.5 cursor-pointer">
                          <input type="checkbox" checked={editActive} onChange={(e) => setEditActive(e.target.checked)} />
                          <span>Activa</span>
                        </label>
                      ) : (
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${z.isActive ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-neutral-100 text-neutral-500 border-neutral-200'}`}>
                          {z.isActive ? 'Activa' : 'Oculta'}
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-right space-x-1 whitespace-nowrap">
                      {isEditing ? (
                        <>
                          <button type="button" disabled={busy} onClick={() => handleSaveEdit(z.id)} className="p-1.5 text-emerald-700 hover:bg-emerald-50 rounded-lg cursor-pointer" title="Guardar">
                            <Check className="w-4 h-4" />
                          </button>
                          <button type="button" onClick={() => setEditingId(null)} className="p-1.5 text-neutral-500 hover:bg-neutral-100 rounded-lg cursor-pointer" title="Cancelar">
                            <X className="w-4 h-4" />
                          </button>
                        </>
                      ) : (
                        <>
                          <button type="button" onClick={() => startEdit(z)} className="p-1.5 text-neutral-600 hover:text-[#121212] hover:bg-neutral-100 rounded-lg cursor-pointer" title="Editar zona">
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button type="button" disabled={busy} onClick={() => requestDelete(z)} className="p-1.5 text-neutral-400 hover:text-red-600 hover:bg-red-50 rounded-lg cursor-pointer" title="Eliminar zona">
                            <Trash2 className="w-4 h-4" />
                          </button>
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
