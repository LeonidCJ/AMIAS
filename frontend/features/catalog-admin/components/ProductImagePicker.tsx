'use client';

import React, { useRef, useState } from 'react';
import { Image as ImageIcon, Link2, Upload, X, ZoomIn } from 'lucide-react';
import { ImageLightboxModal } from './ImageLightboxModal';
import { getErrorMessage } from '../../../lib/utils/error-message';

export interface ProductImagePickerProps {
  value: string;
  onChange: (value: string) => void;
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
        resolve(canvas.toDataURL('image/webp', 0.86));
      };
      img.onerror = () => resolve(raw);
      img.src = raw;
    };
    reader.onerror = () => reject(new Error('Error leyendo el archivo.'));
    reader.readAsDataURL(file);
  });
}

export const ProductImagePicker: React.FC<ProductImagePickerProps> = ({ value, onChange }) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [mode, setMode] = useState<'upload' | 'url'>('upload');
  const [error, setError] = useState<string | null>(null);
  const [zoomOpen, setZoomOpen] = useState(false);

  const handleFile = async (file: File) => {
    setError(null);
    if (!ALLOWED_TYPES.includes(file.type)) {
      setError('Usa una imagen JPG, PNG o WEBP.');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError('La imagen no debe superar 10 MB.');
      return;
    }
    try {
      const optimized = await compressToDataUrl(file);
      onChange(optimized);
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'No se pudo procesar la imagen.'));
    }
  };

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="text-[11px] uppercase tracking-wider font-semibold text-neutral-700 block">
          Imagen de la Prenda (Opcional)
        </label>
        <div className="inline-flex rounded-lg border border-[#e5e5e5] bg-[#fafafa] p-0.5 text-[10px] font-bold uppercase">
          <button
            type="button"
            onClick={() => setMode('upload')}
            className={`px-2.5 py-1 rounded-md transition cursor-pointer inline-flex items-center gap-1 ${
              mode === 'upload' ? 'bg-[#121212] text-white' : 'text-neutral-500 hover:text-[#121212]'
            }`}
          >
            <Upload className="w-3 h-3" />
            <span>Subir Archivo</span>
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

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        {mode === 'upload' ? (
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              const dropped = e.dataTransfer.files?.[0];
              if (dropped) handleFile(dropped);
            }}
            onClick={() => inputRef.current?.click()}
            className="flex-1 px-4 py-3.5 rounded-xl border border-dashed border-[#cccccc] hover:border-[#121212] bg-[#fafafa] flex items-center justify-between gap-3 cursor-pointer transition"
          >
            <input
              ref={inputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => {
                const picked = e.target.files?.[0];
                e.target.value = '';
                if (picked) handleFile(picked);
              }}
              className="hidden"
            />
            <div className="flex items-center gap-2.5 text-xs text-neutral-600">
              <Upload className="w-4 h-4 text-[#9A7634] shrink-0" />
              <span>
                {value
                  ? 'Haz clic o arrastra para cambiar la imagen'
                  : 'Haz clic o arrastra una foto JPG / PNG / WEBP'}
              </span>
            </div>
            <span className="text-[10px] font-mono uppercase text-neutral-400 shrink-0">
              Máx 10MB
            </span>
          </div>
        ) : (
          <input
            type="text"
            value={value.startsWith('data:image/') ? '' : value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="https://... o /images/..."
            className="flex-1 px-3.5 py-3 border border-[#cccccc] rounded-xl text-xs focus:outline-none focus:border-[#121212]"
          />
        )}

        {value ? (
          <div className="relative w-16 h-16 rounded-xl border border-[#e5e5e5] overflow-hidden bg-neutral-100 shrink-0 group">
            <button
              type="button"
              onClick={() => setZoomOpen(true)}
              title="Ampliar vista previa"
              className="w-full h-full block cursor-zoom-in relative"
            >
              <img src={value} alt="Vista previa" className="w-full h-full object-cover" />
              <span className="absolute inset-0 bg-black/35 opacity-0 group-hover:opacity-100 transition flex items-center justify-center text-white">
                <ZoomIn className="w-4 h-4" />
              </span>
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onChange('');
              }}
              title="Quitar imagen"
              className="absolute top-1 right-1 p-0.5 rounded-full bg-black/75 text-white hover:bg-red-600 cursor-pointer z-10"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        ) : (
          <div className="hidden sm:flex w-16 h-16 rounded-xl border border-[#ececec] bg-[#fafafa] items-center justify-center text-neutral-300 shrink-0">
            <ImageIcon className="w-5 h-5" />
          </div>
        )}
      </div>

      {error && <p className="text-[11px] text-red-600 font-semibold">{error}</p>}

      {zoomOpen && value && (
        <ImageLightboxModal
          src={value}
          title="Vista previa de imagen seleccionada"
          onClose={() => setZoomOpen(false)}
        />
      )}
    </div>
  );
};
