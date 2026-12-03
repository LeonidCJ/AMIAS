'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import { MessageCircle } from 'lucide-react';
import { useStoreWhatsAppNumber } from '../../lib/utils/store-contact';
import { ChristmasSantaHat } from '../holiday/ChristmasDecor';

export const FloatingWhatsAppButton: React.FC = () => {
  const pathname = usePathname() || '/';
  const whatsappNumber = useStoreWhatsAppNumber();

  if (pathname.startsWith('/admin') || pathname.startsWith('/login')) {
    return null;
  }

  const isCustomizer = pathname.startsWith('/custom');
  const contextNote = pathname.startsWith('/catalog/')
    ? 'Hola AMIAS, tengo una consulta sobre una prenda del catálogo.'
    : pathname.startsWith('/custom')
      ? 'Hola AMIAS, necesito asesoría para personalizar mi polo DTF.'
      : 'Hola AMIAS, quiero consultar sobre sus polos y envíos.';

  const href = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(contextNote)}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Consultar por WhatsApp"
      className={`fixed bottom-5 right-5 z-30 inline-flex items-center gap-2.5 rounded-full bg-[#121212] hover:bg-neutral-900 text-white border border-[#C9A45C]/70 hover:border-[#E6C987] shadow-lg transition-transform duration-200 hover:-translate-y-0.5 ${
        isCustomizer
          ? 'hidden sm:inline-flex h-11 px-4'
          : 'h-12 px-4 sm:px-5'
      }`}
    >
      <ChristmasSantaHat />
      <span className="w-7 h-7 rounded-full bg-[#25D366]/15 text-[#25D366] inline-flex items-center justify-center shrink-0">
        <MessageCircle className="w-4 h-4" />
      </span>
      <span className="text-xs font-semibold tracking-wide text-[#E6C987] hidden sm:inline">
        ¿Dudas? WhatsApp
      </span>
    </a>
  );
};
