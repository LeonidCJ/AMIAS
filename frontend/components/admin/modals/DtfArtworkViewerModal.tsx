'use client';

import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { AlertTriangle, Download, ExternalLink, Printer, X } from 'lucide-react';

export interface DtfArtworkModalData {
  orderNumber: string;
  productName: string;
  concertEventName?: string;
  artFileName: string;
  format?: string;
  resolutionDpi?: number;
  storageSource?: string;
  isCustomDtf?: boolean;
  previewUrl?: string | null;
  presignedUrl: string;
  customPlacement?: {
    zoneLabel?: string;
    zoneId?: string;
    side?: string;
    cutName?: string;
    sizeLabel?: string;
    colorName?: string;
    scale?: number;
    rotation?: number;
    artworkName?: string;
    artworkWidthPx?: number | null;
    artworkHeightPx?: number | null;
  } | null;
}

interface DtfArtworkViewerModalProps {
  artwork: DtfArtworkModalData;
  onClose: () => void;
}

export const DtfArtworkViewerModal: React.FC<DtfArtworkViewerModalProps> = ({
  artwork,
  onClose,
}) => {
  const [bgMode, setBgMode] = useState<'dark' | 'checker' | 'light'>('dark');
  const [imgFailed, setImgFailed] = useState(false);

  if (typeof document === 'undefined') return null;

  const displaySrc = artwork.previewUrl || artwork.presignedUrl;
  const spec = artwork.customPlacement;
  const stageClass =
    bgMode === 'dark'
      ? 'bg-[#121212]'
      : bgMode === 'light'
        ? 'bg-white'
        : 'bg-[radial-gradient(#d4d4d8_1px,transparent_1px)] [background-size:16px_16px] bg-[#fafafa]';

  return createPortal(
    <div
      onClick={onClose}
      className="fixed inset-0 bg-black/70 backdrop-blur-[2px] z-50 flex items-center justify-center p-4 font-sans"
      role="dialog"
      aria-modal="true"
      aria-label="Visor de arte DTF"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white border border-[#d4d4d4] rounded-3xl w-full max-w-3xl p-6 sm:p-7 relative space-y-5 shadow-2xl max-h-[92vh] overflow-y-auto"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar visor de arte"
          className="absolute top-5 right-5 w-9 h-9 rounded-full flex items-center justify-center text-neutral-500 hover:text-black hover:bg-neutral-100 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="border-b border-[#ececec] pb-4 pr-10 space-y-1">
          <span className="text-[10px] font-mono uppercase tracking-[0.18em] text-[#9A7634] font-bold block">
            {artwork.isCustomDtf === false ? 'Imagen de Prenda de Catálogo' : 'Arte de Estampado DTF · 300 DPI'}
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <Printer className="w-5 h-5 text-[#121212] shrink-0" />
            <h2 className="text-lg sm:text-xl font-bold text-[#121212]">{artwork.productName}</h2>
            <span className="font-mono text-xs px-2.5 py-0.5 rounded-full bg-[#121212] text-[#E6C987] font-semibold">
              {artwork.orderNumber}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-mono text-[11px] text-neutral-500 truncate max-w-full">
            Archivo: <strong className="text-[#121212]">{spec?.artworkName || artwork.artFileName}</strong>
            {artwork.format ? ` · ${artwork.format}` : ''}
          </span>

          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-neutral-100 border border-[#e5e5e5] text-[10px] font-bold uppercase">
            {([
              ['dark', 'Fondo Oscuro'],
              ['checker', 'Transparente'],
              ['light', 'Claro'],
            ] as const).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setBgMode(key)}
                className={`px-2.5 py-1 rounded-lg transition cursor-pointer ${
                  bgMode === key ? 'bg-[#121212] text-[#E6C987]' : 'text-neutral-600 hover:text-black'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div
          className={`w-full min-h-[260px] max-h-[380px] rounded-2xl border border-[#e0e0e0] flex items-center justify-center p-4 overflow-hidden ${stageClass}`}
        >
          {!imgFailed && displaySrc ? (
            <img
              src={displaySrc}
              alt={spec?.artworkName || artwork.productName}
              onError={() => setImgFailed(true)}
              className="max-h-[340px] max-w-full object-contain"
            />
          ) : (
            <div className="text-center max-w-md space-y-2 p-5 bg-white/95 rounded-2xl border border-amber-200 text-xs text-neutral-700">
              <AlertTriangle className="w-6 h-6 text-amber-600 mx-auto" />
              <p className="font-bold text-[#121212]">No se pudo mostrar la vista previa directa</p>
              <p className="text-[11px] text-neutral-600 leading-relaxed">
                {artwork.storageSource === 'cloudinary-private'
                  ? 'El archivo está almacenado en Cloudinary privado; si cambiaste recientemente tus credenciales CLOUDINARY_* en Render o proviene de una cuenta anterior, verifica que CLOUDINARY_API_SECRET coincida.'
                  : 'Intenta abrir o descargar el archivo directamente usando el botón inferior.'}
              </p>
            </div>
          )}
        </div>

        {spec && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs bg-[#fafafa] border border-[#e8e8e8] rounded-2xl p-3.5">
            <div>
              <span className="text-[10px] font-mono uppercase text-neutral-400 block">Zona</span>
              <strong className="text-[#121212]">{spec.zoneLabel || spec.zoneId || 'Estándar'}</strong>
            </div>
            <div>
              <span className="text-[10px] font-mono uppercase text-neutral-400 block">Lado</span>
              <strong className="text-[#121212]">{spec.side === 'BACK' ? 'Espalda' : 'Frente'}</strong>
            </div>
            <div>
              <span className="text-[10px] font-mono uppercase text-neutral-400 block">Escala / Rotación</span>
              <strong className="font-mono text-[#121212]">
                {spec.scale ? `${Math.round(spec.scale * 100)}%` : '100%'} · {spec.rotation ?? 0}°
              </strong>
            </div>
            <div>
              <span className="text-[10px] font-mono uppercase text-neutral-400 block">Resolución</span>
              <strong className="font-mono text-[#121212]">
                {spec.artworkWidthPx && spec.artworkHeightPx
                  ? `${spec.artworkWidthPx}×${spec.artworkHeightPx} px`
                  : `${artwork.resolutionDpi || 300} DPI`}
              </strong>
            </div>
          </div>
        )}

        <div className="pt-2 flex flex-wrap items-center justify-end gap-3 border-t border-[#efefef]">
          <button
            type="button"
            onClick={onClose}
            className="btn-dawn-secondary px-5 py-2.5 text-xs font-bold uppercase tracking-wider cursor-pointer"
          >
            Cerrar
          </button>
          <a
            href={artwork.presignedUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-dawn-primary px-5 py-2.5 text-xs font-bold uppercase tracking-wider inline-flex items-center gap-2"
          >
            <Download className="w-4 h-4 text-[#E6C987]" />
            <span>Descargar Archivo</span>
            <ExternalLink className="w-3.5 h-3.5 opacity-80" />
          </a>
        </div>
      </div>
    </div>,
    document.body,
  );
};
