'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, Palette, Ruler, Scissors, Sparkles, X } from 'lucide-react';
import { MasterDataBundle, masterDataApi } from '../../../lib/api';
import { PrintZonesCrudCard } from './PrintZonesCrudCard';
import { ColorsCrudCard } from './ColorsCrudCard';
import { CutsCrudCard, SizesCrudCard } from './CutsAndSizesCrudCards';
import { ConfirmAlertDialog } from '../../../components/ui/ConfirmAlertDialog';

export interface DeleteConfirmationRequest {
  title: string;
  description: string;
  confirmLabel?: string;
  onConfirm: () => Promise<void>;
}

type AttributeSubTab = 'zones' | 'cuts' | 'colors' | 'sizes';

export const TextileAttributesCrudPanel: React.FC<{ authToken: string }> = ({ authToken }) => {
  const [subTab, setSubTab] = useState<AttributeSubTab>('zones');
  const [bundle, setBundle] = useState<MasterDataBundle>({ colors: [], cuts: [], sizes: [], printZones: [] });
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [pendingDelete, setPendingDelete] = useState<DeleteConfirmationRequest | null>(null);
  const [deleting, setDeleting] = useState(false);

  const handleConfirmDelete = async () => {
    if (!pendingDelete) return;
    try {
      setDeleting(true);
      await pendingDelete.onConfirm();
    } finally {
      setDeleting(false);
      setPendingDelete(null);
    }
  };

  const loadData = useCallback(async () => {
    const token = authToken || (typeof window !== 'undefined' ? localStorage.getItem('access_token') || '' : '');
    try {
      setLoading(true);
      const data = token ? await masterDataApi.getAdminMasterData(token) : await masterDataApi.getPublicMasterData();
      setBundle(data);
    } catch (err: any) {
      setMsg({ type: 'error', text: err.message || 'No se pudieron cargar los parámetros textiles.' });
    } finally {
      setLoading(false);
    }
  }, [authToken]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    if (!msg) return;
    const timer = setTimeout(() => setMsg(null), 5000);
    return () => clearTimeout(timer);
  }, [msg]);

  const token = authToken || (typeof window !== 'undefined' ? localStorage.getItem('access_token') || '' : '');

  const tabs: { key: AttributeSubTab; label: string; count: number; icon: React.ReactNode }[] = [
    { key: 'zones', label: 'Zonas y Tarifas DTF', count: bundle.printZones.length, icon: <Sparkles className="w-3.5 h-3.5 shrink-0" /> },
    { key: 'cuts', label: 'Siluetas & Base', count: bundle.cuts.length, icon: <Scissors className="w-3.5 h-3.5 shrink-0" /> },
    { key: 'colors', label: 'Colores Reactivos', count: bundle.colors.length, icon: <Palette className="w-3.5 h-3.5 shrink-0" /> },
    { key: 'sizes', label: 'Tallas & Medidas', count: bundle.sizes.length, icon: <Ruler className="w-3.5 h-3.5 shrink-0" /> },
  ];

  return (
    <section className="space-y-6 font-sans">
      <div className="border border-[#e8e8e8] p-4 sm:p-6 lg:p-8 bg-white rounded-3xl space-y-6 shadow-sm min-h-[600px]">
        <div className="border-b border-[#f0f0f0] pb-4 space-y-0.5 text-center sm:text-left">
          <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#9A7634] block">
            Catálogo técnico &amp; Tarifario
          </span>
          <h2 className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-[#121212]">
            Parámetros Textiles y Precios DTF
          </h2>
          <p className="text-[13px] text-[#666666]">
            Configura áreas de estampado, precios base por silueta, colores reactivos y tabla de tallas.
          </p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-1.5 p-1.5 bg-[#f5f5f5] rounded-2xl border border-[#e8e8e8]">
          {tabs.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => {
                setSubTab(t.key);
                setMsg(null);
              }}
              className={`h-10 px-2 sm:px-3 rounded-xl text-[11px] sm:text-xs font-bold inline-flex items-center justify-center gap-1.5 sm:gap-2 transition cursor-pointer whitespace-nowrap ${
                subTab === t.key ? 'bg-[#121212] text-white shadow-xs' : 'text-neutral-600 hover:text-[#121212] hover:bg-white/60'
              }`}
            >
              {t.icon}
              <span className="truncate">{t.label}</span>
              <span
                className={`text-[10px] font-mono px-1.5 py-0.2 rounded-full ${
                  subTab === t.key ? 'bg-[#E6C987] text-[#121212]' : 'bg-white text-neutral-700 border border-[#e5e5e5]'
                }`}
              >
                {t.count}
              </span>
            </button>
          ))}
        </div>

        {msg && (
          <div
            role="status"
            className={`fixed bottom-6 right-6 z-50 max-w-md w-[calc(100vw-3rem)] p-4 rounded-2xl border text-xs font-semibold flex items-start justify-between gap-3 shadow-xl ${
              msg.type === 'success'
                ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                : 'bg-red-50 border-red-300 text-red-900'
            }`}
          >
            <div className="flex items-start gap-2.5">
              {msg.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              )}
              <span className="leading-relaxed">{msg.text}</span>
            </div>
            <button
              type="button"
              onClick={() => setMsg(null)}
              aria-label="Cerrar notificación"
              className="p-1 rounded-full text-neutral-500 hover:text-neutral-900 hover:bg-black/5 transition shrink-0 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {loading ? (
          <div className="py-16 text-center text-xs font-semibold uppercase tracking-widest text-neutral-400">
            Cargando parámetros del taller...
          </div>
        ) : (
          <>
            {subTab === 'zones' && (
              <PrintZonesCrudCard authToken={token} zones={bundle.printZones} onRefresh={loadData} onNotify={setMsg} onRequestDelete={setPendingDelete} />
            )}
            {subTab === 'cuts' && (
              <CutsCrudCard authToken={token} cuts={bundle.cuts} onRefresh={loadData} onNotify={setMsg} onRequestDelete={setPendingDelete} />
            )}
            {subTab === 'colors' && (
              <ColorsCrudCard authToken={token} colors={bundle.colors} onRefresh={loadData} onNotify={setMsg} onRequestDelete={setPendingDelete} />
            )}
            {subTab === 'sizes' && (
              <SizesCrudCard authToken={token} sizes={bundle.sizes} onRefresh={loadData} onNotify={setMsg} onRequestDelete={setPendingDelete} />
            )}
          </>
        )}
      </div>

      <ConfirmAlertDialog
        open={Boolean(pendingDelete)}
        title={pendingDelete?.title || ''}
        description={pendingDelete?.description || ''}
        confirmLabel={pendingDelete?.confirmLabel || 'Sí, eliminar'}
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </section>
  );
};
