'use client';

import React, { useRef, useState } from 'react';
import { Upload, X, Snowflake } from 'lucide-react';
import { DtfArtworkAsset, DtfZoneId, PRESET_DTF_ARTWORKS } from '../types/customizer.types';
import { HOLIDAY_DTF_PRESETS } from '../data/holiday-presets';
import { CHRISTMAS_DECOR_ENABLED } from '../../../lib/config/seasonal-theme';

export interface DtfArtworkUploaderProps {
  artwork: DtfArtworkAsset | null;
  zoneId: DtfZoneId;
  onSelectArtwork: (asset: DtfArtworkAsset | null) => void;
}

export const DtfArtworkUploader: React.FC<DtfArtworkUploaderProps> = ({
  artwork,
  zoneId,
  onSelectArtwork,
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const processFile = (file: File) => {
    setUploadError(null);
    const validTypes = ['image/png', 'image/svg+xml', 'image/webp', 'image/jpeg'];
    if (!validTypes.includes(file.type)) {
      setUploadError('Formato inválido. Usa PNG transparente, SVG, WEBP o JPG.');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setUploadError('El archivo no debe superar 10 MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!dataUrl) return;
      const img = new window.Image();
      img.onload = () => {
        onSelectArtwork({
          name: file.name,
          src: dataUrl,
          widthPx: img.naturalWidth || 1000,
          heightPx: img.naturalHeight || 1000,
          isPreset: false,
        });
      };
      img.onerror = () => {
        onSelectArtwork({ name: file.name, src: dataUrl, widthPx: 1000, heightPx: 1000, isPreset: false });
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  };

  const minRecommendedPx = zoneId === 'pocket_10x10' ? 500 : zoneId === 'chest_a4' ? 1000 : 1400;
  const lowRes = artwork && !artwork.isPreset && artwork.widthPx < minRecommendedPx;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-600">
          Archivo Gráfico (PNG / SVG)
        </span>
        {artwork && (
          <button
            type="button"
            onClick={() => onSelectArtwork(null)}
            className="text-[11px] font-semibold text-neutral-500 hover:text-[#121212] inline-flex items-center gap-1 cursor-pointer"
          >
            <X className="w-3 h-3" />
            <span>Quitar</span>
          </button>
        )}
      </div>

      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          const dropped = e.dataTransfer.files?.[0];
          if (dropped) processFile(dropped);
        }}
        onClick={() => inputRef.current?.click()}
        className="px-4 py-3.5 rounded-2xl border border-dashed border-[#cccccc] hover:border-[#121212] bg-[#fafafa] flex items-center justify-between gap-3 cursor-pointer transition"
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/png,image/svg+xml,image/webp,image/jpeg"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) processFile(file);
          }}
          className="hidden"
        />
        <div className="flex items-center gap-3 min-w-0">
          <Upload className="w-4 h-4 text-neutral-600 shrink-0" />
          <span className="text-xs font-semibold text-[#121212] truncate">
            {artwork ? artwork.name : 'Subir o arrastrar diseño (PNG / SVG)'}
          </span>
        </div>
        <span className="text-[10px] font-mono text-neutral-400 shrink-0">300 DPI</span>
      </div>

      {uploadError && <p className="text-[11px] font-medium text-red-600">{uploadError}</p>}
      {lowRes && (
        <p className="text-[11px] font-medium text-amber-700">
          Resolución actual: {artwork.widthPx}px. Recomendado mínimo {minRecommendedPx}px.
        </p>
      )}

      <div className="grid grid-cols-2 gap-2.5">
        {PRESET_DTF_ARTWORKS.map((preset) => (
          <button
            key={preset.name}
            type="button"
            onClick={() => onSelectArtwork(preset)}
            className={`h-10 px-3 rounded-xl border text-xs font-semibold text-center truncate transition cursor-pointer ${
              artwork?.name === preset.name
                ? 'border-[#121212] bg-[#121212] text-white'
                : 'border-[#e8e8e8] bg-white text-neutral-700 hover:border-neutral-400'
            }`}
          >
            {preset.name.replace('.svg', '')}
          </button>
        ))}
      </div>

      {CHRISTMAS_DECOR_ENABLED && (
        <div className="space-y-2 pt-1">
          <span className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-[0.16em] text-[#9A7634] font-semibold">
            <Snowflake className="w-3 h-3 text-[#C9A45C]" />
            <span>Diseños de Temporada</span>
          </span>
          <div className="grid grid-cols-3 gap-2">
            {HOLIDAY_DTF_PRESETS.map((preset) => (
              <button
                key={preset.name}
                type="button"
                onClick={() => onSelectArtwork(preset)}
                className={`h-9 px-2.5 rounded-xl border text-[11px] font-semibold text-center truncate transition cursor-pointer ${
                  artwork?.name === preset.name
                    ? 'border-[#C9A45C] bg-[#121212] text-[#E6C987]'
                    : 'border-[#e8e8e8] bg-[#fafafa] text-neutral-700 hover:border-[#C9A45C]'
                }`}
              >
                {preset.name.replace('.svg', '')}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
