'use client';

import React, { useEffect, useState } from 'react';
import {
  X,
  Receipt,
  CheckCircle2,
  Scissors,
  XCircle,
  Calendar,
} from 'lucide-react';
import { QueueItem } from '../ProductionQueueTable';
import { paymentsApi } from '../../../lib/api';
import { ReceiptAuditPanel } from '../../../features/production/components/ReceiptAuditPanel';
import { ReceiptImageStage } from '../../../features/production/components/ReceiptImageStage';

export interface ReceiptViewerModalProps {
  item: QueueItem;
  apiBase?: string;
  authToken?: string;
  isUpdating?: boolean;
  onApproveAndStartProduction: (orderId: string) => void;
  onRejectOrder: (order: { orderId: string; orderNumber: string }) => void;
  onReceiptImageUpdated?: (orderId: string, newDataUrl: string) => void;
  onClose: () => void;
}

export const ReceiptViewerModal: React.FC<ReceiptViewerModalProps> = ({
  item,
  authToken,
  isUpdating = false,
  onApproveAndStartProduction,
  onRejectOrder,
  onReceiptImageUpdated,
  onClose,
}) => {
  const [resolvedUrl, setResolvedUrl] = useState<string>(item.receiptUrl || '');
  const [loadingReceipt, setLoadingReceipt] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  useEffect(() => {
    let active = true;
    const dbUrl = item.receiptUrl || '';
    if (
      dbUrl.startsWith('data:image/') ||
      dbUrl.startsWith('data:application/pdf') ||
      /^https?:\/\//i.test(dbUrl)
    ) {
      setResolvedUrl(dbUrl);
      setLoadingReceipt(false);
      return;
    }

    const token =
      authToken || (typeof window !== 'undefined' ? localStorage.getItem('access_token') || '' : '');

    async function loadOnDemand() {
      if (token) {
        try {
          setLoadingReceipt(true);
          const data = await paymentsApi.getOrderReceiptImage(item.orderId, token);
          if (active && data?.receiptUrl) {
            setResolvedUrl(data.receiptUrl);
            setLoadingReceipt(false);
            return;
          }
        } catch {
          // Fallback a cache local si existe
        }
      }

      if (active && typeof window !== 'undefined') {
        try {
          const cache = JSON.parse(localStorage.getItem('amias_voucher_cache') || '{}');
          const cached =
            cache[item.orderId] ||
            cache[item.orderNumber] ||
            (item.receiptOperationCode ? cache[item.receiptOperationCode] : '');
          if (cached) {
            setResolvedUrl(cached);
            setLoadingReceipt(false);
            return;
          }
        } catch {
          // ignore cache parse errors
        }
      }

      if (active) {
        setResolvedUrl(dbUrl);
        setLoadingReceipt(false);
      }
    }

    loadOnDemand();
    return () => {
      active = false;
    };
  }, [item, authToken]);

  const opCode = item.receiptOperationCode || `OP-${item.orderNumber.replace('#ORD-', '')}94`;
  const shaHash = item.receiptFileHash || '';

  const handleAttachLegacyImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || !e.target.files[0]) return;
    const file = e.target.files[0];

    setUploadingImage(true);
    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!dataUrl) {
        setUploadingImage(false);
        return;
      }

      setResolvedUrl(dataUrl);
      try {
        await paymentsApi.attachOrderReceiptImage(item.orderId, file);
      } catch {
        // Local state kept if upload fallback applies
      } finally {
        setUploadingImage(false);
        if (onReceiptImageUpdated) {
          onReceiptImageUpdated(item.orderId, dataUrl);
        }
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="fixed inset-0 bg-black/65 backdrop-blur-[2px] z-50 flex items-center justify-center p-4 font-sans overflow-y-auto">
      <div className="bg-white border border-[#d4d4d4] rounded-3xl w-full max-w-5xl p-6 sm:p-7 relative space-y-5 shadow-2xl max-h-[94vh] overflow-y-auto">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 w-9 h-9 rounded-full flex items-center justify-center text-[#737373] hover:text-[#121212] hover:bg-[#f5f5f5] transition cursor-pointer"
          aria-label="Cerrar visor"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Cabecera */}
        <div className="border-b border-[#e5e5e5] pb-4 pr-10 flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <span className="text-[11px] font-mono uppercase tracking-[0.16em] text-[#9A7634] block">
              Revisión de comprobante
            </span>
            <div className="flex flex-wrap items-center gap-2.5">
              <Receipt className="w-5 h-5 text-[#121212] shrink-0" />
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#121212]">
                Verificación de Voucher
              </h2>
              <span className="font-mono text-xs font-semibold px-2.5 py-1 rounded-full bg-[#121212] text-white whitespace-nowrap">
                {item.orderNumber}
              </span>
            </div>
          </div>
        </div>

        {/* Contenido Principal */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <ReceiptImageStage
            key={item.orderId}
            orderNumber={item.orderNumber}
            opCode={opCode}
            resolvedUrl={resolvedUrl}
            loadingReceipt={loadingReceipt}
            uploadingImage={uploadingImage}
            onAttachLegacyImage={handleAttachLegacyImage}
          />
          <ReceiptAuditPanel item={item} opCode={opCode} shaHash={shaHash} />
        </div>

        {/* Pie del Modal con botones simétricos */}
        <div className="pt-4 border-t border-[#e5e5e5] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="inline-flex items-center gap-2 text-xs text-[#737373] whitespace-nowrap shrink-0">
            <Calendar className="w-4 h-4 text-[#8a8a8a] shrink-0" />
            <span>
              Registrado:{' '}
              <strong className="text-[#121212] font-mono tabular-nums">
                {new Date(item.receiptCreatedAt || item.orderCreatedAt).toLocaleString('es-PE')}
              </strong>
            </span>
          </div>

          {item.orderStatus === 'CONFIRMED' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full sm:w-auto">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onRejectOrder({ orderId: item.orderId, orderNumber: item.orderNumber });
                }}
                className="h-11 px-5 rounded-full border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 text-xs font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap transition cursor-pointer"
              >
                <XCircle className="w-4 h-4 shrink-0" />
                <span>Rechazar / Cancelar</span>
              </button>

              <button
                type="button"
                disabled={isUpdating}
                onClick={() => {
                  onApproveAndStartProduction(item.orderId);
                  onClose();
                }}
                className="h-11 px-5 rounded-full bg-[#121212] hover:bg-[#262626] text-white text-xs font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap transition cursor-pointer shadow-xs disabled:opacity-50"
              >
                <Scissors className="w-4 h-4 text-[#E6C987] shrink-0" />
                <span>
                  {item.isCatalogDirect ? 'Aprobar y Preparar Envío' : 'Aprobar e Iniciar Confección'}
                </span>
              </button>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-end gap-3">
              <span className="h-11 px-4 rounded-full inline-flex items-center gap-2 text-xs font-semibold text-[#121212] bg-[#fafafa] border border-[#e5e5e5] whitespace-nowrap">
                <CheckCircle2 className="w-4 h-4 text-[#9A7634] shrink-0" />
                <span>Comprobante auditado</span>
              </span>
              <button
                type="button"
                onClick={onClose}
                className="h-11 px-6 rounded-full border border-[#d4d4d4] bg-white hover:bg-[#f5f5f5] text-[#121212] text-xs font-semibold whitespace-nowrap transition cursor-pointer"
              >
                Cerrar visor
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
