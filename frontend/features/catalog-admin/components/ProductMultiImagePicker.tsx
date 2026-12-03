'use client';

import React, { useRef, useState } from 'react';
import { Link2, Plus, Star, Upload, X, ZoomIn } from 'lucide-react';
import { ImageLightboxModal } from './ImageLightboxModal';
import { getErrorMessage } from '../../../lib/utils/error-message';

export interface ProductMultiImagePickerProps {
  label: string;
  images: string[];
  onChange: (nextImages: string[]) => void;
  maxImages?: number;
  helperText?: string;
}

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

function compressToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const raw = typeof reader.result === 'string' ? reader.result : '';
      if (!raw) return reject(new Error('No se pudo leer la imagen.'));
      const img = new window.Image();
      img.onload = () => {
        const maxSide = 960;
        const scale = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
        canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
        const ctx = canvas.getContext('2d');
        if (!ctx) return resolve(raw);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/webp', 0.84));
      };
      img.onerror = () => resolve(raw);
      img.src = raw;
    };
    reader.onerror = () => reject(new Error('Error leyendo el archivo.'));
    reader.readAsDataURL(file);
  });
}

export const ProductMultiImagePicker: React.FC<ProductMultiImagePickerProps> = ({
  label,
  images,
  onChange,
  maxImages = 12,
  helperText,
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [mode, setMode] = useState<'upload' | 'url'>('upload');
  const [urlDraft, setUrlDraft] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
  const [zoomSrc, setZoomSrc] = useState<string | null>(null);

  const handleFiles = async (fileList: FileList | File[]) => {
    setError(null);
    const incoming = Array.from(fileList);
    if (incoming.length === 0) return;
    const remaining = maxImages - images.length;
    if (remaining <= 0) {
      setError(`Máximo ${maxImages} imágenes permitidas.`);
      return;
    }

    const batch = incoming.slice(0, remaining);
    const validFiles: File[] = [];
    for (const file of batch) {
      if (!ALLOWED_TYPES.includes(file.type)) {
        setError('Solo se permiten imágenes JPG, PNG o WEBP.');
        continue;
      }
      if (file.size > 10 * 1024 * 1024) {
        setError('Cada imagen debe pesar máximo 10 MB.');
        continue;
      }
      validFiles.push(file);
    }
    if (validFiles.length === 0) return;

    try {
      setProcessing(true);
      const optimized = await Promise.all(validFiles.map(compressToDataUrl));
      const merged = Array.from(new Set([...images, ...optimized])).slice(0, maxImages);
      onChange(merged);
      if (incoming.length > remaining) {
        setError(`Se agregaron ${validFiles.length} foto(s). Límite máximo: ${maxImages}.`);
      }
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'No se pudieron procesar las imágenes.'));
    } finally {
      setProcessing(false);
    }
  };

  const handleAddUrl = () => {
    setError(null);
    const trimmed = urlDraft.trim();
    if (!trimmed) return;
    if (images.length >= maxImages) {
      setError(`Máximo ${maxImages} imágenes permitidas.`);
      return;
    }
    if (images.includes(trimmed)) {
      setUrlDraft('');
      return;
    }
    onChange([...images, trimmed]);
    setUrlDraft('');
  };

  const handleRemove = (idx: number) => {
    onChange(images.filter((_, i) => i !== idx));
  };

  const handleMakeCover = (idx: number) => {
    if (idx <= 0 || idx >= images.length) return;
    const chosen = images[idx];
    const rest = images.filter((_, i) => i !== idx);
    onChange([chosen, ...rest]);
  };

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <label className="text-[11px] uppercase tracking-wider font-semibold text-neutral-700 block">
            {label}
          </label>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-white border border-[#e5e5e5] text-neutral-500">
            {images.length}/{maxImages}
          </span>
        </div>

        <div className="inline-flex rounded-lg border border-[#e5e5e5] bg-white p-0.5 text-[10px] font-bold uppercase">
          <button
            type="button"
            onClick={() => setMode('upload')}
            className={`px-2.5 py-1 rounded-md transition cursor-pointer inline-flex items-center gap-1 ${
              mode === 'upload' ? 'bg-[#121212] text-white' : 'text-neutral-500 hover:text-[#121212]'
            }`}
          >
            <Upload className="w-3 h-3" />
            <span>Subir Archivos</span>
          </button>
          <button
            type="button"
            onClick={() => setMode('url')}
            className={`px-2.5 py-1 rounded-md transition cursor-pointer inline-flex items-center gap-1 ${
              mode === 'url' ? 'bg-[#121212] text-white' : 'text-neutral-500 hover:text-[#121212]'
            }`}
          >
            <Link2 className="w-3 h-3" />
            <span>Por URL</span>
          </button>
        </div>
      </div>

      {mode === 'upload' ? (
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            if (e.dataTransfer.files?.length) handleFiles(e.dataTransfer.files);
          }}
          onClick={() => inputRef.current?.click()}
          className="px-4 py-3 rounded-xl border border-dashed border-[#cccccc] hover:border-[#121212] bg-white flex items-center justify-between gap-3 cursor-pointer transition"
        >
          <input
            ref={inputRef}
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => {
              if (e.target.files?.length) handleFiles(e.target.files);
              e.target.value = '';
            }}
            className="hidden"
          />
          <div className="flex items-center gap-2.5 text-xs text-neutral-600">
            <Upload className="w-4 h-4 text-[#9A7634] shrink-0" />
            <span>
              {processing
                ? 'Optimizando imágenes...'
                : images.length > 0
                  ? 'Haz clic o arrastra para agregar más fotos (puedes elegir varias)'
                  : 'Haz clic o arrastra una o varias fotos JPG / PNG / WEBP'}
            </span>
          </div>
          <span className="text-[10px] font-mono uppercase text-neutral-400 shrink-0">
            Máx 10MB c/u
          </span>
        </div>
      ) : (
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={urlDraft}
            onChange={(e) => setUrlDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleAddUrl();
              }
            }}
            placeholder="https://... o /images/..."
            className="flex-1 px-3.5 py-2.5 border border-[#cccccc] rounded-xl bg-white text-xs focus:outline-none focus:border-[#121212]"
          />
          <button
            type="button"
            onClick={handleAddUrl}
            disabled={!urlDraft.trim() || images.length >= maxImages}
            className="h-9 px-3.5 rounded-xl bg-[#121212] hover:bg-[#9A7634] text-white text-[11px] font-bold inline-flex items-center gap-1 transition cursor-pointer disabled:opacity-40"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Agregar</span>
          </button>
        </div>
      )}

      {images.length > 0 && (
        <div className="flex flex-wrap gap-2.5 pt-1">
          {images.map((src, idx) => (
            <div
              key={`${idx}-${src.slice(0, 48)}`}
              className={`relative w-20 h-20 rounded-xl border overflow-hidden bg-neutral-100 shrink-0 group ${
                idx === 0 ? 'border-[#C9A45C] ring-1 ring-[#C9A45C]' : 'border-[#e0e0e0]'
              }`}
            >
              <button
                type="button"
                onClick={() => setZoomSrc(src)}
                title="Ampliar vista previa"
                className="w-full h-full block cursor-zoom-in relative"
              >
                <img src={src} alt={`Foto ${idx + 1}`} className="w-full h-full object-cover" />
                <span className="absolute inset-0 bg-black/35 opacity-0 group-hover:opacity-100 transition flex items-center justify-center text-white">
                  <ZoomIn className="w-4 h-4" />
                </span>
              </button>

              {idx === 0 ? (
                <span className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded bg-[#121212]/90 text-[#E6C987] text-[8px] font-mono font-bold uppercase tracking-wider">
                  Portada
                </span>
              ) : (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleMakeCover(idx);
                  }}
                  title="Usar como portada"
                  className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded bg-black/70 hover:bg-[#C9A45C] text-white hover:text-[#121212] text-[8px] font-bold inline-flex items-center gap-0.5 cursor-pointer z-10 transition"
                >
                  <Star className="w-2.5 h-2.5" />
                  <span>Portada</span>
                </button>
              )}

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleRemove(idx);
                }}
                title="Quitar imagen"
                aria-label={`Quitar imagen ${idx + 1}`}
                className="absolute top-1 right-1 p-0.5 rounded-full bg-black/75 text-white hover:bg-red-600 cursor-pointer z-10"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
      )}

      {helperText && <p className="text-[11px] text-neutral-500">{helperText}</p>}
      {error && <p className="text-[11px] text-red-600 font-semibold">{error}</p>}

      {zoomSrc && (
        <ImageLightboxModal
          src={zoomSrc}
          title={label}
          onClose={() => setZoomSrc(null)}
        />
      )}
    </div>
  );
};
