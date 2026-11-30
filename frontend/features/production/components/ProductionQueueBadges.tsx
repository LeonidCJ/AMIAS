import React from 'react';
import { AlertTriangle, CheckCircle2, Clock, Truck } from 'lucide-react';
import { QueueItem } from '../../../components/admin/ProductionQueueTable';

export const QueuePriorityBadge: React.FC<{ item: QueueItem }> = ({ item }) => {
  const isReadyForDispatch = item.orderStatus === 'READY';
  const isCompleted = item.orderStatus === 'COMPLETED';
  const days = item.daysRemaining;
  const isPostEvent = Boolean(item.isPostEvent || (days !== null && days < 0));
  const hasEvent = item.hasConcertEvent ?? Boolean(item.eventDate);
  const isUrgent =
    !isReadyForDispatch &&
    !isCompleted &&
    Boolean(item.isUrgent || (days !== null && days <= 2 && days >= 0));

  if (isCompleted) {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wide bg-emerald-50 text-emerald-700 border border-emerald-200 whitespace-nowrap">
        <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0" />
        <span>En Camino / Entregado</span>
      </span>
    );
  }
  if (isReadyForDispatch) {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wide bg-amber-50 text-[#9A7634] border border-[#C9A45C]/60 whitespace-nowrap">
        <Truck className="w-3 h-3 text-[#9A7634] shrink-0" />
        <span>Listo · Por Despachar</span>
      </span>
    );
  }
  if (isUrgent) {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wide bg-red-100 text-red-800 border border-red-300 animate-pulse whitespace-nowrap">
        <AlertTriangle className="w-3 h-3 text-red-600 shrink-0" />
        <span>URGENTE &lt; 48H</span>
      </span>
    );
  }
  if (!hasEvent) {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wide bg-[#fafafa] text-[#9A7634] border border-[#C9A45C]/50 whitespace-nowrap">
        <Clock className="w-3 h-3 text-[#9A7634] shrink-0" />
        <span>{item.isCatalogDirect === false ? 'Personalizado DTF' : 'Colección Estudio'}</span>
      </span>
    );
  }
  if (isPostEvent) {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wide bg-neutral-100 text-neutral-600 border border-neutral-200 whitespace-nowrap">
        <Clock className="w-3 h-3 text-neutral-500 shrink-0" />
        <span>Post-show · Stock</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wide bg-neutral-100 text-neutral-700 border border-neutral-200 whitespace-nowrap">
      <Clock className="w-3 h-3 text-neutral-500 shrink-0" />
      <span>{days === 0 ? 'Hoy es el show' : `En ${days} días`}</span>
    </span>
  );
};

export const QueueOrderStatusBadge: React.FC<{ item: QueueItem }> = ({ item }) => {
  const styleClass =
    item.orderStatus === 'CONFIRMED'
      ? 'bg-amber-100 text-amber-900 border border-amber-300'
      : item.orderStatus === 'IN_CUTTING'
      ? 'bg-blue-100 text-blue-900 border border-blue-300'
      : item.orderStatus === 'DTF_PRINTING'
      ? 'bg-purple-100 text-purple-900 border border-purple-300'
      : 'bg-emerald-100 text-emerald-900 border border-emerald-300';

  const label =
    item.orderStatus === 'CONFIRMED'
      ? item.isCatalogDirect
        ? '1. Por Preparar'
        : '1. Confirmado'
      : item.orderStatus === 'IN_CUTTING'
      ? item.isCatalogDirect
        ? 'En Preparación'
        : '2. En Corte'
      : item.orderStatus === 'DTF_PRINTING'
      ? item.isCatalogDirect
        ? 'En Preparación'
        : '3. DTF'
      : item.isCatalogDirect
      ? '2. Listo para Envío'
      : '4. Listo';

  return (
    <span
      className={`inline-block px-2.5 py-0.5 rounded-full text-[9px] font-extrabold uppercase tracking-wide whitespace-nowrap ${styleClass}`}
    >
      {label}
    </span>
  );
};
