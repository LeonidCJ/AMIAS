'use client';

import React from 'react';
import Link from 'next/link';
import { RefreshCw, WifiOff, ArrowRight, MessageCircle } from 'lucide-react';
import { useStoreWhatsAppNumber } from '../../lib/utils/store-contact';
import { BrandImage } from './BrandImage';

interface BrandLoaderProps {
  label?: string;
  compact?: boolean;
}

export const BrandFullScreenLoader: React.FC<BrandLoaderProps> = ({
  label = 'Cargando estudio AMIAS...',
  compact = false,
}) => {
  return (
    <div
      suppressHydrationWarning
      className={`${
        compact ? 'py-24' : 'min-h-screen'
      } bg-white flex flex-col items-center justify-center px-6 text-center font-sans`}
    >
      <div className="space-y-4">
        <div className="relative w-14 h-14 mx-auto flex items-center justify-center">
          <span className="absolute inset-0 rounded-full border-2 border-[#e8e8e8]" />
          <span className="absolute inset-0 rounded-full border-2 border-transparent border-t-[#C9A45C] animate-spin" />
          <span className="text-xs font-extrabold tracking-[-0.04em] text-[#121212]">AM</span>
        </div>

        <div className="space-y-1">
          <span className="text-sm font-bold tracking-[0.22em] uppercase text-[#121212] block">
            AMIAS
          </span>
          <span className="text-xs text-neutral-500 block">{label}</span>
        </div>
      </div>
    </div>
  );
};

export const ProductGridSkeleton: React.FC<{ count?: number }> = ({ count = 8 }) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5 sm:gap-6">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="bg-white p-2.5 rounded-2xl border border-[#e8e8e8] space-y-3 animate-pulse"
        >
          <div className="bg-[#f2f2f2] aspect-[4/5] rounded-xl" />
          <div className="px-1 pb-1 space-y-2">
            <div className="h-3.5 bg-[#ebebeb] rounded-full w-3/4" />
            <div className="h-3 bg-[#f3f3f3] rounded-full w-1/2" />
            <div className="h-3.5 bg-[#e5e5e5] rounded-full w-1/4 pt-1" />
          </div>
        </div>
      ))}
    </div>
  );
};

interface ConnectionFallbackCardProps {
  title?: string;
  description?: string;
  onRetry?: () => void;
  homeHref?: string;
}

export const ConnectionFallbackCard: React.FC<ConnectionFallbackCardProps> = ({
  title = 'No pudimos conectar con el taller',
  description = 'El servidor está respondiendo lento o se interrumpió temporalmente. Puedes reintentar en unos segundos.',
  onRetry,
  homeHref,
}) => {
  const whatsappNumber = useStoreWhatsAppNumber();
  return (
    <div className="border border-[#e5e5e5] rounded-3xl overflow-hidden bg-white shadow-sm grid grid-cols-1 md:grid-cols-12 items-stretch">
      <div className="md:col-span-5 relative min-h-[220px] bg-[#121212] overflow-hidden">
        <BrandImage
          src="/images/cotton-craft-stack.jpg"
          alt="Taller AMIAS Textile Studio"
          fill
          sizes="(max-width: 768px) 100vw, 40vw"
          className="object-cover opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#121212]/95 via-[#121212]/45 to-transparent flex flex-col justify-end p-6 sm:p-7 text-white">
          <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#E6C987] font-semibold">
            AMIAS Textile Studio
          </span>
          <strong className="font-display text-base font-semibold mt-1 tracking-tight">
            Servicio en recuperación
          </strong>
        </div>
      </div>

      <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6">
        <div className="space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FAF6EC] border border-[#E6C987]/70 text-[10px] font-mono uppercase tracking-[0.15em] text-[#8A6728] font-bold">
            <WifiOff className="w-3.5 h-3.5 text-[#9A7634] shrink-0" />
            <span>Estado temporal</span>
          </div>

          <div className="space-y-1.5">
            <h3 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#121212]">
              {title}
            </h3>
            <p className="text-xs sm:text-sm text-neutral-500 leading-relaxed">
              {description}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
            {onRetry && (
              <button
                type="button"
                onClick={onRetry}
                className="h-10 px-5 rounded-xl bg-[#121212] hover:bg-[#262626] text-white text-xs font-semibold inline-flex items-center justify-center gap-2 cursor-pointer transition"
              >
                <RefreshCw className="w-3.5 h-3.5 text-[#E6C987]" />
                <span>Reintentar</span>
              </button>
            )}

            {homeHref && (
              <Link
                href={homeHref}
                className="h-10 px-5 rounded-xl border border-[#d4d4d4] hover:border-[#121212] text-[#121212] text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition"
              >
                <span>Ir al inicio</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            )}
          </div>
        </div>

        <div className="border-t border-[#f0f0f0] pt-4 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="text-neutral-400">¿El problema persiste?</span>
          <a
            href={`https://wa.me/${whatsappNumber}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-emerald-700 hover:text-emerald-900 font-semibold inline-flex items-center gap-1.5 transition"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            <span>Soporte por WhatsApp</span>
          </a>
        </div>
      </div>
    </div>
  );
};
