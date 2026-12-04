'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Sparkles,
  ShieldCheck,
  LogOut,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Layers,
} from 'lucide-react';
import { InventoryMonitorTab } from '../../../components/admin/InventoryMonitorTab';
import { RegisterBatchModal } from '../../../components/admin/modals/RegisterBatchModal';
import { ConcertDeficitPredictorSection } from '../../../features/inventory/components/ConcertDeficitPredictorSection';
import { SalesSnapshotsCalibrationSection } from '../../../features/inventory/components/SalesSnapshotsCalibrationSection';
import { PrefilledBatchData } from '../../../features/inventory/types/batch.types';
import { logout } from '../../../lib/auth/session';
import { API_BASE } from '../../../lib/api';

export default function AdminInventoryPage() {
  const router = useRouter();
  const [authToken, setAuthToken] = useState('');
  const [showRegisterBatchModal, setShowRegisterBatchModal] = useState(false);
  const [prefilledBatchData, setPrefilledBatchData] = useState<PrefilledBatchData | null>(null);
  const [stockRefreshTick, setStockRefreshTick] = useState(0);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    const savedToken = localStorage.getItem('access_token') || '';
    const savedRole = localStorage.getItem('user_role') || '';

    if (!savedToken || (savedRole !== 'ADMIN' && savedRole !== 'OPERARIO')) {
      router.replace('/login');
      return;
    }

    setAuthToken(savedToken);
  }, [router]);

  const handleLogoutAdmin = () => {
    logout();
    router.replace('/login');
  };

  return (
    <div className="min-h-screen bg-white text-[#121212] font-sans selection:bg-neutral-900 selection:text-white flex flex-col justify-between overflow-x-clip">
      <div className="bg-[#121212] text-white text-[9.5px] sm:text-[11px] tracking-[0.06em] sm:tracking-[0.15em] uppercase text-center py-2 sm:py-2.5 px-3 sm:px-4 font-semibold flex items-center justify-center gap-1.5 sm:gap-2 border-b border-neutral-800">
        <Sparkles className="w-3.5 h-3.5 text-amber-300 shrink-0" />
        <span>CONSOLA DE ALMACÉN TEXTIL AMIAS • CONTROL DE STOCK, PREDICCIÓN &amp; LOTES ACID</span>
      </div>

      <header className="border-b border-[#e8e8e8] bg-white sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 h-16 sm:h-20 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 sm:gap-4 min-w-0">
            <button
              onClick={() => router.push('/admin/production?tab=stock')}
              className="p-2 border border-neutral-200 hover:border-black rounded-xl text-neutral-600 hover:text-black transition cursor-pointer shrink-0"
              title="Volver al Panel Operativo"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <button onClick={() => router.push('/admin/production')} className="text-left cursor-pointer shrink-0">
              <span className="text-xl sm:text-2xl font-extrabold tracking-[-0.04em] uppercase block leading-none">AMIAS</span>
              <span className="text-[9px] sm:text-[10px] tracking-[0.2em] sm:tracking-[0.25em] text-neutral-400 uppercase font-sans mt-1 block">
                Textile Studio Lima
              </span>
            </button>
          </div>

          <div className="flex items-center gap-2 sm:gap-4 shrink-0">
            <button
              onClick={() => {
                setPrefilledBatchData(null);
                setShowRegisterBatchModal(true);
              }}
              className="btn-dawn-primary px-2.5 sm:px-3.5 py-2 sm:py-2.5 text-[10px] sm:text-xs font-bold uppercase tracking-wider inline-flex items-center gap-1.5 cursor-pointer shadow-sm"
            >
              <Layers className="w-3.5 h-3.5 text-amber-300 shrink-0" />
              <span className="sm:hidden">Lote</span>
              <span className="hidden sm:inline">Registrar Ingreso de Lote</span>
            </button>

            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-neutral-100 border border-neutral-200 rounded-full text-xs font-semibold text-neutral-600 uppercase">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Almacén Textil</span>
            </div>

            <button
              onClick={handleLogoutAdmin}
              title="Cerrar Sesión"
              className="p-2 border border-neutral-200 hover:border-red-600 hover:bg-red-50 text-neutral-600 hover:text-red-600 rounded-full transition cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 py-6 sm:py-10 space-y-6 sm:space-y-8 flex-1 w-full min-w-0">
        {feedback && (
          <div
            className={`p-4 border text-xs font-semibold flex items-center gap-2 rounded-2xl ${
              feedback.type === 'success'
                ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                : 'bg-red-50 border-red-300 text-red-800'
            }`}
          >
            {feedback.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            ) : (
              <AlertCircle className="w-4 h-4 text-red-600" />
            )}
            <span>{feedback.text}</span>
          </div>
        )}

        <ConcertDeficitPredictorSection
          authToken={authToken}
          refreshSignal={stockRefreshTick}
          onAutoFillBatch={(prefill) => {
            setPrefilledBatchData(prefill);
            setShowRegisterBatchModal(true);
          }}
        />

        <SalesSnapshotsCalibrationSection
          authToken={authToken}
          refreshSignal={stockRefreshTick}
          onNotify={(msg) => setFeedback(msg)}
        />

        <InventoryMonitorTab
          apiBase={API_BASE}
          refreshSignal={stockRefreshTick}
          onOpenRegisterBatchModal={() => {
            setPrefilledBatchData(null);
            setShowRegisterBatchModal(true);
          }}
        />
      </main>

      {showRegisterBatchModal && (
        <RegisterBatchModal
          authToken={authToken}
          apiBase={API_BASE}
          initialData={prefilledBatchData}
          initialBatchData={prefilledBatchData}
          onSuccess={(message) => {
            setFeedback({ type: 'success', text: message });
            setStockRefreshTick((prev) => prev + 1);
            setPrefilledBatchData(null);
          }}
          onClose={() => {
            setShowRegisterBatchModal(false);
            setPrefilledBatchData(null);
          }}
        />
      )}

      <footer className="border-t border-[#e8e8e8] bg-[#fbfbfb] py-8 text-center text-[11px] text-neutral-400 font-sans">
        © 2026 AMIAS. Todos los derechos reservados. Lima, Perú.
      </footer>
    </div>
  );
}
