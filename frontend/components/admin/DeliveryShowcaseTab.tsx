'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Camera, Eye, EyeOff, Loader2, MapPin, Plus, Trash2, Upload, X } from 'lucide-react';
import { catalogApi, DeliveryShowcaseItem } from '../../lib/api';
import { getErrorMessage } from '../../lib/utils/error-message';

interface DeliveryShowcaseTabProps {
  authToken: string;
  onFeedback: (fb: { type: 'success' | 'error'; text: string }) => void;
}

export const DeliveryShowcaseTab: React.FC<DeliveryShowcaseTabProps> = ({
  authToken,
  onFeedback,
}) => {
  const [items, setItems] = useState<DeliveryShowcaseItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const [imageInput, setImageInput] = useState('');
  const [caption, setCaption] = useState('');
  const [location, setLocation] = useState('');

  const loadItems = useCallback(async () => {
    if (!authToken) return;
    try {
      setLoading(true);
      const data = await catalogApi.getAdminDeliveryShowcase(authToken);
      setItems(Array.isArray(data) ? data : []);
    } catch (err: unknown) {
      onFeedback({ type: 'error', text: getErrorMessage(err, 'No se pudo cargar la galería de entregas.') });
    } finally {
      setLoading(false);
    }
  }, [authToken, onFeedback]);

  useEffect(() => {
    loadItems();
  }, [loadItems]);

  const handleFilePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      onFeedback({ type: 'error', text: 'La fotografía de entrega no debe superar 10 MB.' });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImageInput(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!imageInput.trim()) {
      onFeedback({ type: 'error', text: 'Sube una fotografía o pega una URL válida primero.' });
      return;
    }

    try {
      setSubmitting(true);
      await catalogApi.createDeliveryShowcase(
        {
          imageUrl: imageInput.trim(),
          caption: caption.trim() || undefined,
          location: location.trim() || undefined,
          isActive: true,
        },
        authToken,
      );
      setImageInput('');
      setCaption('');
      setLocation('');
      onFeedback({ type: 'success', text: 'Foto de entrega publicada en la portada.' });
      await loadItems();
    } catch (err: unknown) {
      onFeedback({ type: 'error', text: getErrorMessage(err, 'Error al publicar foto de entrega.') });
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleActive = async (item: DeliveryShowcaseItem) => {
    try {
      setBusyId(item.id);
      await catalogApi.updateDeliveryShowcase(item.id, { isActive: !item.isActive }, authToken);
      setItems((prev) =>
        prev.map((row) => (row.id === item.id ? { ...row, isActive: !row.isActive } : row)),
      );
      onFeedback({
        type: 'success',
        text: item.isActive ? 'Foto ocultada del inicio.' : 'Foto visible nuevamente en el inicio.',
      });
    } catch (err: unknown) {
      onFeedback({ type: 'error', text: getErrorMessage(err, 'No se pudo actualizar visibilidad.') });
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      setBusyId(id);
      await catalogApi.deleteDeliveryShowcase(id, authToken);
      setItems((prev) => prev.filter((row) => row.id !== id));
      setConfirmDeleteId(null);
      onFeedback({ type: 'success', text: 'Foto eliminada de la galería.' });
    } catch (err: unknown) {
      onFeedback({ type: 'error', text: getErrorMessage(err, 'No se pudo eliminar la fotografía.') });
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6 font-sans">
      <div className="border border-[#e8e8e8] p-4 sm:p-6 lg:p-8 bg-white rounded-3xl space-y-6 shadow-sm">
        <div className="border-b border-[#f0f0f0] pb-4 flex flex-col items-center text-center sm:flex-row sm:items-center sm:text-left justify-between gap-3">
          <div className="space-y-1">
            <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#9A7634] block">
              Portada Pública · Confianza
            </span>
            <h2 className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-[#121212]">
              Galería de Entregas Realizadas
            </h2>
            <p className="text-[13px] text-[#666666]">
              Las fotos activas se muestran automáticamente en «Nuestros pedidos en acción» de la página de inicio.
            </p>
          </div>
          <span className="px-3 py-1 rounded-full bg-neutral-100 border border-[#e5e5e5] text-xs font-mono font-bold text-[#121212] self-center sm:self-auto shrink-0">
            {items.filter((i) => i.isActive).length} visibles / {items.length} total
          </span>
        </div>

        <form onSubmit={handleCreate} className="grid grid-cols-1 lg:grid-cols-12 gap-5 bg-[#fafafa] border border-[#e8e8e8] rounded-2xl p-4 sm:p-5">
          <div className="lg:col-span-4 space-y-2">
            <label className="block text-[11px] font-bold uppercase tracking-wider text-neutral-700">
              Fotografía del pedido *
            </label>
            <div className="relative">
              <label className="flex flex-col items-center justify-center gap-2 border-2 border-dashed border-[#cccccc] hover:border-[#121212] rounded-xl p-4 bg-white cursor-pointer transition text-center min-h-[132px]">
                {imageInput ? (
                  <img src={imageInput} alt="Vista previa de entrega" className="max-h-28 rounded-lg object-contain" />
                ) : (
                  <>
                    <Upload className="w-5 h-5 text-[#9A7634]" />
                    <span className="text-xs font-semibold text-[#121212]">Subir foto desde dispositivo</span>
                    <span className="text-[10px] text-neutral-400">Se alojará optimizada en Cloudinary (Máx. 10 MB)</span>
                  </>
                )}
                <input type="file" accept="image/*" onChange={handleFilePick} className="hidden" />
              </label>
              {imageInput && (
                <button
                  type="button"
                  onClick={() => setImageInput('')}
                  title="Cancelar o quitar foto"
                  aria-label="Cancelar o quitar foto"
                  className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/80 hover:bg-red-600 text-white flex items-center justify-center shadow-xs transition cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            {imageInput && (
              <button
                type="button"
                onClick={() => setImageInput('')}
                className="text-[11px] font-semibold text-red-600 hover:text-red-700 underline underline-offset-2 cursor-pointer"
              >
                Quitar foto seleccionada
              </button>
            )}
            <input
              type="text"
              value={imageInput.startsWith('data:') ? '' : imageInput}
              onChange={(e) => setImageInput(e.target.value)}
              placeholder="O pega URL https://... directa"
              className="w-full px-3 py-2 border border-[#cccccc] rounded-lg text-[11px] font-mono bg-white focus:outline-none focus:border-[#121212]"
            />
          </div>

          <div className="lg:col-span-8 flex flex-col justify-between gap-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5 sm:col-span-2">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-neutral-700">
                  Descripción corta (Opcional)
                </label>
                <input
                  type="text"
                  maxLength={140}
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  placeholder="Ej. Pedido DTF Boxy Fit entregado antes del concierto"
                  className="w-full px-3.5 py-2.5 border border-[#cccccc] rounded-xl text-xs bg-white focus:outline-none focus:border-[#121212]"
                />
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-neutral-700">
                  Distrito o destino (Opcional)
                </label>
                <input
                  type="text"
                  maxLength={60}
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Ej. Jesús María, Lima · o Shalom Trujillo"
                  className="w-full px-3.5 py-2.5 border border-[#cccccc] rounded-xl text-xs bg-white focus:outline-none focus:border-[#121212]"
                />
              </div>
            </div>

            <div className="flex justify-end">
            <button
              type="submit"
              disabled={submitting || !imageInput.trim()}
              className="btn-dawn-primary px-5 py-2.5 text-xs font-bold uppercase tracking-wider inline-flex items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
              <span>{submitting ? 'Subiendo...' : 'Publicar en Portada'}</span>
            </button>
            </div>
          </div>
        </form>

        {loading ? (
          <div className="py-12 text-center text-xs text-neutral-500">Cargando galería de entregas...</div>
        ) : items.length === 0 ? (
          <div className="border border-dashed border-[#cccccc] rounded-2xl p-10 text-center space-y-2 text-neutral-500">
            <Camera className="w-7 h-7 mx-auto text-neutral-400" />
            <p className="text-xs font-semibold text-[#121212]">Aún no hay fotografías subidas por el equipo</p>
            <p className="text-[11px]">Mientras tanto la portada muestra fotos referenciales del estudio.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {items.map((item) => (
              <div
                key={item.id}
                className={`border rounded-2xl overflow-hidden flex flex-col justify-between transition ${
                  item.isActive ? 'border-[#e5e5e5] bg-white' : 'border-dashed border-neutral-300 bg-neutral-50 opacity-75'
                }`}
              >
                <div className="aspect-[4/3] bg-neutral-100 relative overflow-hidden">
                  <img src={item.imageUrl} alt={item.caption || 'Entrega'} className="w-full h-full object-cover" />
                  <span
                    className={`absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                      item.isActive ? 'bg-emerald-600 text-white' : 'bg-neutral-700 text-white'
                    }`}
                  >
                    {item.isActive ? 'Visible' : 'Oculta'}
                  </span>
                </div>

                <div className="p-4 space-y-3">
                  <div className="space-y-1 min-h-[38px]">
                    <p className="text-xs font-semibold text-[#121212] line-clamp-2">
                      {item.caption || 'Sin descripción'}
                    </p>
                    {item.location && (
                      <p className="text-[11px] font-mono text-[#9A7634] flex items-center gap-1">
                        <MapPin className="w-3 h-3 shrink-0" />
                        <span>{item.location}</span>
                      </p>
                    )}
                  </div>

                  <div className="pt-2.5 border-t border-[#f0f0f0] flex items-center justify-between gap-2">
                    <button type="button" disabled={busyId === item.id} onClick={() => handleToggleActive(item)} className="px-3 py-1.5 rounded-lg border border-[#dddddd] hover:border-[#121212] text-[11px] font-semibold inline-flex items-center gap-1.5 cursor-pointer">
                      {item.isActive ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      <span>{item.isActive ? 'Ocultar' : 'Mostrar'}</span>
                    </button>

                    {confirmDeleteId === item.id ? (
                      <div className="flex items-center gap-1.5">
                        <button type="button" onClick={() => setConfirmDeleteId(null)} className="px-2 py-1 text-[11px] text-neutral-600 hover:text-black cursor-pointer">No</button>
                        <button type="button" disabled={busyId === item.id} onClick={() => handleDelete(item.id)} className="px-2.5 py-1 rounded-lg bg-red-600 text-white text-[11px] font-bold cursor-pointer">Confirmar</button>
                      </div>
                    ) : (
                      <button type="button" onClick={() => setConfirmDeleteId(item.id)} className="p-1.5 rounded-lg text-neutral-400 hover:text-red-600 hover:bg-red-50 cursor-pointer" aria-label="Eliminar foto de entrega">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
