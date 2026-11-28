'use client';

import React, { useEffect } from 'react';
import { X } from 'lucide-react';

export interface ImageLightboxModalProps {
  src: string;
  title?: string;
  onClose: () => void;
}

export const ImageLightboxModal: React.FC<ImageLightboxModalProps> = ({
  src,
  title = 'Vista previa de prenda',
  onClose,
}) => {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  return (
    <div
      onClick={onClose}
      role="dialog"
      aria-label={title}
      className="fixed inset-0 z-[70] bg-black/75 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6 font-sans"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative bg-white rounded-3xl border border-[#262626] shadow-2xl max-w-xl w-full overflow-hidden"
      >
        <div className="px-5 py-3.5 border-b border-[#ececec] flex items-center justify-between gap-3">
          <span className="text-xs font-bold uppercase tracking-wider text-[#121212] truncate">
            {title}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar vista ampliada"
            className="w-8 h-8 rounded-full border border-[#e5e5e5] hover:border-[#121212] flex items-center justify-center text-neutral-600 hover:text-[#121212] transition cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="bg-[#f6f6f6] p-4 flex items-center justify-center max-h-[75vh]">
          <img
            src={src}
            alt={title}
            className="max-h-[68vh] w-auto max-w-full rounded-2xl object-contain shadow-sm"
          />
        </div>
      </div>
    </div>
  );
};
