import React, { useState } from 'react';
import {
  ExternalLink,
  Image as ImageIcon,
  RefreshCcw,
  RotateCcw,
  RotateCw,
  Upload,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';

interface ReceiptImageStageProps {
  orderNumber: string;
  opCode: string;
  resolvedUrl: string;
  loadingReceipt?: boolean;
  uploadingImage: boolean;
  onAttachLegacyImage: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

const openReceiptInNewTab = (url: string) => {
  if (!url) return;
  if (!url.startsWith('data:')) {
    window.open(url, '_blank', 'noopener,noreferrer');
    return;
  }

  try {
    const commaIdx = url.indexOf(',');
    if (commaIdx === -1) return;
    const header = url.slice(5, commaIdx);
    const mimeType = header.split(';')[0] || 'application/octet-stream';
    const base64 = url.slice(commaIdx + 1);
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    const blob = new Blob([bytes], { type: mimeType });
    const blobUrl = URL.createObjectURL(blob);
    window.open(blobUrl, '_blank', 'noopener,noreferrer');
    setTimeout(() => URL.revokeObjectURL(blobUrl), 60_000);
  } catch {
    window.open(url, '_blank', 'noopener,noreferrer');
  }
};

export const ReceiptImageStage: React.FC<ReceiptImageStageProps> = ({
  orderNumber,
  opCode,
  resolvedUrl,
  loadingReceipt = false,
  uploadingImage,
  onAttachLegacyImage,
}) => {
  const [zoom, setZoom] = useState<number>(1);
  const [rotation, setRotation] = useState<number>(0);
  const [naturalSize, setNaturalSize] = useState<{ w: number; h: number } | null>(null);

  const isRemoteHttp = Boolean(resolvedUrl && /^https?:\/\//i.test(resolvedUrl));
  const isRemotePdf =
    isRemoteHttp &&
    (/\.pdf($|\?)/i.test(resolvedUrl) || resolvedUrl.includes('/raw/download'));
  const isDataImage = Boolean(
    resolvedUrl && (resolvedUrl.startsWith('data:image/') || (isRemoteHttp && !isRemotePdf)),
  );
  const isDataPdf = Boolean(
    resolvedUrl && (resolvedUrl.startsWith('data:application/pdf') || isRemotePdf),
  );
  const hasDocument = Boolean((isDataImage || isDataPdf) && resolvedUrl);

  const zoomIn = () => setZoom((prev) => Math.min(3, Number((prev + 0.5).toFixed(1))));
  const zoomOut = () => setZoom((prev) => Math.max(1, Number((prev - 0.5).toFixed(1))));
  const rotateLeft = () => setRotation((prev) => (prev + 270) % 360);
  const rotateRight = () => setRotation((prev) => (prev + 90) % 360);
  const resetView = () => {
    setZoom(1);
    setRotation(0);
  };
  const toggleImageZoom = () => setZoom((prev) => (prev === 1 ? 2 : 1));

  const isQuarterTurn = rotation % 180 !== 0;
  const baseBox = 430;
  const imageLayout = (() => {
    if (!naturalSize || naturalSize.w === 0 || naturalSize.h === 0) {
      return null;
    }
    const maxW = isQuarterTurn ? baseBox : 540;
    const maxH = isQuarterTurn ? 540 : baseBox;
    const fitScale = Math.min(maxW / naturalSize.w, maxH / naturalSize.h, 1);
    const dispW = Math.round(naturalSize.w * fitScale * zoom);
    const dispH = Math.round(naturalSize.h * fitScale * zoom);
    return {
      dispW,
      dispH,
      boxW: isQuarterTurn ? dispH : dispW,
      boxH: isQuarterTurn ? dispW : dispH,
    };
  })();

  return (
    <div className="lg:col-span-7 bg-[#fafafa] border border-[#e5e5e5] rounded-2xl p-4 flex flex-col">
      <div className="w-full flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-[#e5e5e5]">
        <span className="text-xs font-semibold text-[#525252] inline-flex items-center gap-1.5">
          <ImageIcon className="w-4 h-4 text-[#737373]" />
          <span>Comprobante del cliente</span>
        </span>

        {hasDocument && (
          <div className="flex items-center gap-1.5 flex-wrap">
            {isDataImage && (
              <>
                <div className="inline-flex items-center bg-white border border-[#d4d4d4] rounded-full p-0.5 shadow-2xs">
                  <button
                    type="button"
                    onClick={rotateLeft}
                    title="Girar 90° a la izquierda"
                    aria-label="Girar 90 grados a la izquierda"
                    className="w-7 h-7 rounded-full inline-flex items-center justify-center text-[#121212] hover:bg-[#f5f5f5] transition cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                  <span className="px-1.5 text-[11px] font-mono font-semibold text-[#121212] tabular-nums min-w-[34px] text-center">
                    {rotation}°
                  </span>
                  <button
                    type="button"
                    onClick={rotateRight}
                    title="Girar 90° a la derecha"
                    aria-label="Girar 90 grados a la derecha"
                    className="w-7 h-7 rounded-full inline-flex items-center justify-center text-[#121212] hover:bg-[#f5f5f5] transition cursor-pointer"
                  >
                    <RotateCw className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="inline-flex items-center bg-white border border-[#d4d4d4] rounded-full p-0.5 shadow-2xs">
                  <button
                    type="button"
                    onClick={zoomOut}
                    disabled={zoom <= 1}
                    title="Alejar"
                    className="w-7 h-7 rounded-full inline-flex items-center justify-center text-[#121212] hover:bg-[#f5f5f5] disabled:opacity-35 transition cursor-pointer"
                  >
                    <ZoomOut className="w-3.5 h-3.5" />
                  </button>
                  <span className="px-2 text-[11px] font-mono font-semibold text-[#121212] tabular-nums min-w-[44px] text-center">
                    {Math.round(zoom * 100)}%
                  </span>
                  <button
                    type="button"
                    onClick={zoomIn}
                    disabled={zoom >= 3}
                    title="Acercar"
                    className="w-7 h-7 rounded-full inline-flex items-center justify-center text-[#121212] hover:bg-[#f5f5f5] disabled:opacity-35 transition cursor-pointer"
                  >
                    <ZoomIn className="w-3.5 h-3.5" />
                  </button>
                  {(zoom > 1 || rotation !== 0) && (
                    <button
                      type="button"
                      onClick={resetView}
                      title="Restablecer zoom y rotación"
                      className="w-7 h-7 rounded-full inline-flex items-center justify-center text-[#737373] hover:text-[#121212] hover:bg-[#f5f5f5] transition cursor-pointer"
                    >
                      <RefreshCcw className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </>
            )}

            <button
              type="button"
              onClick={() => openReceiptInNewTab(resolvedUrl)}
              className="h-8 px-3.5 rounded-full bg-white border border-[#121212] text-[#121212] hover:bg-[#121212] hover:text-white text-xs font-semibold inline-flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap"
            >
              <span>Abrir en pestaña</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      {loadingReceipt ? (
        <div className="w-full h-[430px] sm:h-[480px] rounded-xl bg-white border border-[#e5e5e5] flex flex-col items-center justify-center gap-3">
          <div className="w-7 h-7 border-2 border-[#e5e5e5] border-t-[#C9A45C] rounded-full animate-spin" />
          <span className="text-xs text-neutral-500">Cargando comprobante...</span>
        </div>
      ) : isDataImage && resolvedUrl ? (
        <div
          className={`w-full h-[430px] sm:h-[480px] overflow-auto rounded-xl bg-white border border-[#e5e5e5] p-3 flex ${
            zoom === 1 ? 'items-center justify-center' : 'items-start justify-start'
          }`}
        >
          <div
            style={
              imageLayout
                ? { width: `${imageLayout.boxW}px`, height: `${imageLayout.boxH}px` }
                : undefined
            }
            className="relative flex items-center justify-center shrink-0 m-auto"
          >
            <img
              src={resolvedUrl}
              alt={`Voucher de pago ${orderNumber}`}
              onLoad={(e) => {
                const { naturalWidth, naturalHeight } = e.currentTarget;
                if (naturalWidth > 0 && naturalHeight > 0) {
                  setNaturalSize({ w: naturalWidth, h: naturalHeight });
                }
              }}
              onClick={toggleImageZoom}
              title={zoom === 1 ? 'Clic para ampliar 2x' : 'Clic para volver a 1x'}
              style={
                imageLayout
                  ? {
                      width: `${imageLayout.dispW}px`,
                      height: `${imageLayout.dispH}px`,
                      maxWidth: 'none',
                      transform: `rotate(${rotation}deg)`,
                    }
                  : {
                      maxHeight: '430px',
                      width: 'auto',
                      transform: `rotate(${rotation}deg)`,
                    }
              }
              className={`object-contain rounded-lg select-none transition-transform duration-150 ${
                zoom < 2 ? 'cursor-zoom-in' : 'cursor-zoom-out'
              }`}
            />
          </div>
        </div>
      ) : isDataPdf && resolvedUrl ? (
        <iframe
          src={resolvedUrl}
          title={`Voucher PDF ${orderNumber}`}
          className="w-full h-[460px] rounded-xl border border-[#e5e5e5] bg-white"
        />
      ) : (
        <div className="w-full h-[400px] bg-white border border-dashed border-[#d4d4d4] rounded-2xl p-6 flex flex-col items-center justify-center text-center space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-[#f5f5f5] border border-[#e5e5e5] flex items-center justify-center">
            <ImageIcon className="w-6 h-6 text-[#737373]" />
          </div>
          <div className="space-y-1.5 max-w-xs">
            <strong className="text-xs font-bold uppercase tracking-wider text-[#121212] block">
              Sin imagen adjunta
            </strong>
            <p className="text-xs text-[#737373] leading-relaxed">
              El pedido <strong className="text-[#121212]">{orderNumber}</strong> se registró solo con el código{' '}
              <strong className="text-[#121212]">OP #{opCode}</strong>.
            </p>
          </div>
          <label className="h-10 px-4 rounded-full bg-[#121212] hover:bg-[#262626] text-white text-xs font-semibold inline-flex items-center justify-center gap-2 cursor-pointer transition">
            <Upload className="w-3.5 h-3.5 text-[#E6C987]" />
            <span>{uploadingImage ? 'Guardando...' : 'Adjuntar comprobante'}</span>
            <input
              type="file"
              accept="image/jpeg,image/png,application/pdf"
              onChange={onAttachLegacyImage}
              className="hidden"
            />
          </label>
        </div>
      )}

      {isDataImage && (
        <p className="text-[11px] text-[#8a8a8a] mt-2.5 text-center">
          Usa los botones de giro (90°), haz clic en la imagen para alternar el zoom o &ldquo;Abrir en pestaña&rdquo; para verla en tamaño completo.
        </p>
      )}
    </div>
  );
};
