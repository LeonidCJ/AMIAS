'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { X, CheckCircle2 } from 'lucide-react';
import { createProductRequest, RequestCategory } from '@/lib/api';
import { REQUEST_CATEGORIES } from './requestCategories';

interface ProductRequestModalProps {
  open: boolean;
  defaultCategory?: RequestCategory;
  allowedCategories?: RequestCategory[];
  onClose: () => void;
}

export function ProductRequestModal({
  open,
  defaultCategory = 'MODEL',
  allowedCategories,
  onClose,
}: ProductRequestModalProps) {
  const visibleCategories = allowedCategories?.length
    ? REQUEST_CATEGORIES.filter((c) => allowedCategories.includes(c.id))
    : REQUEST_CATEGORIES;
  const resolvedDefault = visibleCategories.some((c) => c.id === defaultCategory)
    ? defaultCategory
    : (visibleCategories[0]?.id || 'MODEL');

  const pathname = usePathname() || '/catalog';
  const [category, setCategory] = useState<RequestCategory>(resolvedDefault);
  const [requestedTitle, setRequestedTitle] = useState('');
  const [preferredHex, setPreferredHex] = useState('#1E3A5F');
  const [details, setDetails] = useState('');
  const [website, setWebsite] = useState('');
  const [sessionEmail, setSessionEmail] = useState('');
  const [hasSession, setHasSession] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!open) return;
    setCategory(resolvedDefault);
    setSubmitted(false);
    setError(null);
    setRequestedTitle('');
    setDetails('');
    setWebsite('');
    setPreferredHex('#1E3A5F');
    try {
      const token = localStorage.getItem('access_token');
      const savedEmail = localStorage.getItem('user_email') || '';
      setHasSession(Boolean(token));
      setSessionEmail(savedEmail);
    } catch {
      setHasSession(false);
    }
  }, [open, resolvedDefault]);

  if (!open) return null;

  const currentMeta = visibleCategories.find((c) => c.id === category) || visibleCategories[0] || REQUEST_CATEGORIES[0];

  const handleSelectCategory = (next: RequestCategory) => {
    if (next === category) return;
    setCategory(next);
    setRequestedTitle('');
    setDetails('');
    setError(null);
    setPreferredHex('#1E3A5F');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!requestedTitle.trim()) {
      setError('Completa el campo principal (*) para enviar tu sugerencia.');
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      const token =
        typeof window !== 'undefined' ? localStorage.getItem('access_token') || undefined : undefined;
      await createProductRequest(
        {
          category,
          requestedTitle: requestedTitle.trim(),
          details: details.trim() || undefined,
          preferredHex: category === 'COLOR' ? preferredHex : undefined,
          website: website || undefined,
        },
        token,
      );
      setSubmitted(true);
    } catch (err: any) {
      setError(err.message || 'No pudimos enviar tu solicitud. Intenta nuevamente.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-3xl bg-white border border-[#e8e8e8] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#e8e8e8] bg-[#fafafa]">
          <div>
            <h2 className="font-serif text-lg font-bold text-[#121212]">
              {visibleCategories.some((c) => c.id === 'CONCERT')
                ? 'Solicitar Corte, Color o Concierto'
                : 'Solicitar Nuevo Corte o Color'}
            </h2>
            <p className="text-[11px] text-neutral-500">
              Solo llena el dato principal (*); lo demás es opcional.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-neutral-500 hover:bg-neutral-200/70 hover:text-[#121212] transition cursor-pointer"
            aria-label="Cerrar"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {submitted ? (
          <div className="p-8 text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center mx-auto text-emerald-600">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div className="space-y-1.5">
              <h3 className="font-serif text-xl font-bold text-[#121212]">
                Solicitud recibida por el taller
              </h3>
              <p className="text-xs text-neutral-600 max-w-sm mx-auto leading-relaxed">
                Revisaremos tu sugerencia para próximos drops y producción textil. Si deseas pedir otro corte o color adicional, puedes enviar uno nuevo.
              </p>
            </div>
            <div className="flex items-center justify-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => {
                  setSubmitted(false);
                  setRequestedTitle('');
                  setDetails('');
                  setError(null);
                }}
                className="px-4 py-2.5 rounded-xl border border-[#e8e8e8] text-xs font-semibold text-[#121212] hover:bg-neutral-100 transition cursor-pointer"
              >
                Enviar otra sugerencia
              </button>
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 rounded-xl bg-[#121212] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#9A7634] transition cursor-pointer"
              >
                Listo
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-600">
                  Elige una categoría por envío
                </span>
                <span className="text-[10px] text-neutral-400">1 opción a la vez</span>
              </div>
              <div className={`grid gap-2 ${visibleCategories.length === 2 ? 'grid-cols-2' : 'grid-cols-3'}`}>
                {visibleCategories.map((item) => {
                  const active = category === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelectCategory(item.id)}
                      className={`h-10 px-2.5 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                        active
                          ? 'bg-[#121212] text-white border-[#121212]'
                          : 'bg-[#fafafa] text-[#121212] border-[#e8e8e8] hover:border-neutral-400'
                      }`}
                    >
                      {item.icon}
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-bold uppercase tracking-wider text-neutral-700 block">
                {currentMeta.fieldLabel}
              </label>
              <input
                type="text"
                value={requestedTitle}
                onChange={(e) => setRequestedTitle(e.target.value)}
                placeholder={currentMeta.placeholder}
                maxLength={140}
                required
                className="w-full h-11 px-3.5 rounded-xl border border-[#e8e8e8] bg-[#fafafa] text-xs text-[#121212] focus:bg-white focus:outline-none focus:border-[#121212]"
              />
            </div>

            {category === 'COLOR' && (
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold uppercase tracking-wider text-neutral-500 block">
                  Tono aproximado (opcional)
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={preferredHex}
                    onChange={(e) => setPreferredHex(e.target.value.toUpperCase())}
                    className="w-11 h-11 rounded-xl border border-[#e8e8e8] cursor-pointer bg-white p-1"
                  />
                  <input
                    type="text"
                    value={preferredHex}
                    onChange={(e) => setPreferredHex(e.target.value.toUpperCase())}
                    maxLength={7}
                    className="flex-1 h-11 px-3.5 rounded-xl border border-[#e8e8e8] bg-[#fafafa] text-xs font-mono text-[#121212] focus:outline-none focus:border-[#121212]"
                  />
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-[11px] font-bold uppercase tracking-wider text-neutral-500 block">
                Detalles (opcional)
              </label>
              <textarea
                rows={2}
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                maxLength={500}
                placeholder={currentMeta.detailsPlaceholder}
                className="w-full p-3 rounded-xl border border-[#e8e8e8] bg-[#fafafa] text-xs text-[#121212] resize-none focus:bg-white focus:outline-none focus:border-[#121212]"
              />
            </div>

            {hasSession ? (
              <p className="text-[11px] text-neutral-500 bg-[#fafafa] border border-[#e8e8e8] rounded-xl px-3.5 py-2">
                Te avisaremos en tu cuenta cuando evaluemos tu sugerencia{sessionEmail ? ` (${sessionEmail})` : ''}.
              </p>
            ) : (
              <p className="text-[11px] text-neutral-600 bg-[#fafafa] border border-[#e8e8e8] rounded-xl px-3.5 py-2 leading-relaxed">
                Tu sugerencia se enviará de forma anónima. Si quieres recibir aviso cuando la revisemos,{' '}
                <Link href={`/login?next=${encodeURIComponent(pathname)}`} onClick={onClose} className="font-semibold text-[#9A7634] underline hover:text-[#121212]">
                  inicia sesión
                </Link>.
              </p>
            )}
            <input type="text" name="website" value={website} onChange={(e) => setWebsite(e.target.value)} tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />

            {error && <p className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-xl px-3 py-2">{error}</p>}

            <div className="flex items-center justify-end gap-2.5 pt-1">
              <button type="button" onClick={onClose} className="h-10 px-4 rounded-xl border border-[#e8e8e8] text-xs font-semibold text-neutral-600 hover:bg-neutral-100 transition cursor-pointer">
                Cancelar
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="h-10 px-5 rounded-xl bg-[#121212] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#9A7634] disabled:opacity-60 transition cursor-pointer"
              >
                {submitting ? 'Enviando...' : 'Enviar solicitud'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
