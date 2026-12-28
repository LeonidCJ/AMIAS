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
        compact ? 'py-20' : 'min-h-screen'
      } bg-white flex flex-col items-center justify-center px-6 text-center font-sans`}
    >
      <div className="space-y-4">
        <div className="w-16 h-16 mx-auto flex items-center justify-center">
          <svg
            viewBox="0 0 64 64"
            fill="none"
            className="w-16 h-16"
            aria-label="Logo AMIAS cargando"
          >
            <rect
              x="6"
              y="6"
              width="52"
              height="52"
              rx="14"
              stroke="#EAEAEA"
              strokeWidth="1.5"
            />
            <rect
              x="6"
              y="6"
              width="52"
              height="52"
              rx="14"
              stroke="#C9A45C"
              strokeWidth="2"
              strokeLinecap="round"
              style={{ ['--stroke-len' as string]: '208' }}
              className="animate-logo-draw"
            />
            <path
              d="M21 44 L32 18 L43 44"
              stroke="#121212"
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ ['--stroke-len' as string]: '62' }}
              className="animate-logo-draw"
            />
            <path
              d="M25.5 35.5 H38.5"
              stroke="#C9A45C"
              strokeWidth="2.4"
              strokeLinecap="round"
              style={{ ['--stroke-len' as string]: '18' }}
              className="animate-logo-draw-delay"
            />
          </svg>
        </div>

        <div className="space-y-1">
          <span className="text-sm font-bold tracking-[0.26em] uppercase text-[#121212] block">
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
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-6">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="bg-white p-2.5 rounded-2xl border border-[#e8e8e8] space-y-3"
        >
          <div className="skeleton-shimmer aspect-[4/5] rounded-xl" />
          <div className="px-1 pb-1 space-y-2">
            <div className="skeleton-shimmer h-2.5 rounded-full w-1/3" />
            <div className="skeleton-shimmer h-3.5 rounded-full w-4/5" />
            <div className="flex items-center gap-1.5 pt-0.5">
              <span className="skeleton-shimmer w-4 h-4 rounded-full" />
              <span className="skeleton-shimmer w-4 h-4 rounded-full" />
              <span className="skeleton-shimmer w-4 h-4 rounded-full" />
            </div>
            <div className="skeleton-shimmer h-4 rounded-full w-1/3" />
          </div>
        </div>
      ))}
    </div>
  );
};

export const ProductDetailSkeleton: React.FC = () => (
  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 py-8 space-y-6">
    <div className="flex items-center justify-between">
      <div className="skeleton-shimmer h-4 w-36 rounded-full" />
      <div className="skeleton-shimmer h-8 w-24 rounded-full" />
    </div>
    <div className="rounded-3xl bg-[#121212] p-4 sm:p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10">
      <div className="lg:col-span-6 space-y-3">
        <div className="skeleton-shimmer-dark aspect-[4/5] rounded-2xl" />
        <div className="flex gap-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="skeleton-shimmer-dark w-14 h-16 rounded-xl" />
          ))}
        </div>
      </div>
      <div className="lg:col-span-6 space-y-5 py-2">
        <div className="skeleton-shimmer-dark h-3 w-28 rounded-full" />
        <div className="skeleton-shimmer-dark h-8 w-3/4 rounded-xl" />
        <div className="skeleton-shimmer-dark h-9 w-28 rounded-full" />
        <div className="flex gap-2 pt-2">
          <div className="skeleton-shimmer-dark h-9 w-28 rounded-full" />
          <div className="skeleton-shimmer-dark h-9 w-28 rounded-full" />
        </div>
        <div className="flex gap-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="skeleton-shimmer-dark w-10 h-10 rounded-full" />
          ))}
        </div>
        <div className="grid grid-cols-2 gap-3 pt-4">
          <div className="skeleton-shimmer-dark h-12 rounded-full" />
          <div className="skeleton-shimmer-dark h-12 rounded-full" />
        </div>
      </div>
    </div>
  </div>
);

export const AdminWorkspaceSkeleton: React.FC = () => (
  <div className="border border-[#e8e8e8] bg-white rounded-3xl p-4 sm:p-6 lg:p-8 shadow-sm space-y-6 min-h-[600px]">
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#f0f0f0] pb-4">
      <div className="space-y-2">
        <div className="skeleton-shimmer h-6 w-52 rounded-lg" />
        <div className="skeleton-shimmer h-3.5 w-72 max-w-full rounded-full" />
      </div>
      <div className="skeleton-shimmer h-10 w-44 rounded-xl" />
    </div>
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="p-5 border border-[#efefef] rounded-2xl space-y-3 bg-[#fafafa]">
          <div className="flex items-center justify-between gap-2">
            <div className="skeleton-shimmer h-4 w-32 rounded-full" />
            <div className="skeleton-shimmer h-5 w-16 rounded-full" />
          </div>
          <div className="skeleton-shimmer h-3 w-full rounded-full" />
          <div className="skeleton-shimmer h-3 w-2/3 rounded-full" />
          <div className="skeleton-shimmer h-8 w-full rounded-xl mt-2" />
        </div>
      ))}
    </div>
  </div>
);

export const FinanceDashboardSkeleton: React.FC = () => (
  <div className="space-y-5">
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
      {Array.from({ length: 3 }).map((_, i) => (
        <div key={i} className="p-4 rounded-2xl border border-[#efefef] bg-white space-y-2.5">
          <div className="skeleton-shimmer h-3 w-28 rounded-full" />
          <div className="skeleton-shimmer h-7 w-36 rounded-lg" />
          <div className="skeleton-shimmer h-3 w-44 rounded-full" />
        </div>
      ))}
    </div>
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      <div className="lg:col-span-8 bg-white border border-[#e8e8e8] rounded-3xl p-5 space-y-4">
        <div className="skeleton-shimmer h-5 w-40 rounded-lg" />
        <div className="h-44 flex items-end gap-2 pt-4">
          {[42, 68, 35, 84, 58, 92, 46, 74, 62, 88].map((h, i) => (
            <div key={i} className="flex-1 flex flex-col items-center justify-end gap-2 h-full">
              <div className="skeleton-shimmer w-full rounded-t-md" style={{ height: `${h}%` }} />
              <div className="skeleton-shimmer h-2.5 w-6 rounded-full" />
            </div>
          ))}
        </div>
      </div>
      <div className="lg:col-span-4 bg-white border border-[#e8e8e8] rounded-3xl p-5 space-y-4">
        <div className="skeleton-shimmer h-5 w-44 rounded-lg" />
        <div className="skeleton-shimmer h-3 w-full rounded-full" />
        <div className="grid grid-cols-2 gap-3">
          <div className="skeleton-shimmer h-20 rounded-2xl" />
          <div className="skeleton-shimmer h-20 rounded-2xl" />
        </div>
      </div>
    </div>
  </div>
);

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
            <p className="text-xs sm:text-sm text-neutral-500 leading-relaxed">{description}</p>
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
