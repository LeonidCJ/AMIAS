'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Check, AlertCircle, ShieldCheck, Package, Tag, ArrowRight, ArrowLeft, LogOut } from 'lucide-react';
import { logout } from '../../../../lib/auth/session';
import { catalogApi } from '../../../../lib/api';
import { ProductSizesSelector, TextileSizeOption } from '../../../../features/catalog-admin/components/ProductSizesSelector';
import { ProductVariantsConfigurator } from '../../../../features/catalog-admin/components/ProductVariantsConfigurator';
import { ProductPhotosPanel } from '../../../../features/catalog-admin/components/ProductPhotosPanel';
import {
  ConcertEventOption, TextileColorOption, TextileCutOption,
  createProductFormSchema, CreateProductFormData,
} from '../../../../features/catalog-admin/schemas/product-form.schema';

export default function NewProductAdminPage() {
  const router = useRouter();
  const [events, setEvents] = useState<ConcertEventOption[]>([]);
  const [cuts, setCuts] = useState<TextileCutOption[]>([]);
  const [colors, setColors] = useState<TextileColorOption[]>([]);
  const [sizes, setSizes] = useState<TextileSizeOption[]>([]);
  const [authToken, setAuthToken] = useState('');
  const [serverFeedback, setServerFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const {
    register, handleSubmit, setValue, watch, reset,
    formState: { errors, isSubmitting },
  } = useForm<CreateProductFormData>({
    resolver: zodResolver(createProductFormSchema),
    defaultValues: {
      name: '', description: '', basePrice: undefined,
      concertEventId: '', cutId: '', cutIds: [], colorId: '', colorVariants: [], sizeIds: [], imageUrl: '', galleryImages: [],
    },
  });

  const selectedSizeIds = watch('sizeIds') || [];
  const selectedCutIds = watch('cutIds') || [];
  const selectedVariants = watch('colorVariants') || [];
  const referenceImages = watch('galleryImages') || [];

  useEffect(() => {
    const savedToken = localStorage.getItem('access_token') || '';
    const savedRole = localStorage.getItem('user_role') || '';
    if (!savedToken || savedRole !== 'ADMIN') {
      router.replace(savedRole === 'OPERARIO' ? '/admin/production' : '/login');
      return;
    }
    setAuthToken(savedToken);

    async function loadMasterAndEvents() {
      try {
        const [eventsData, masterData] = await Promise.all([
          catalogApi.getConcertEvents(),
          catalogApi.getMasterData(),
        ]);
        setEvents(eventsData);
        const loadedCuts: TextileCutOption[] = masterData.cuts || [];
        const loadedColors: TextileColorOption[] = masterData.colors || [];
        setCuts(loadedCuts);
        setColors(loadedColors);
        setSizes(masterData.sizes || []);
        if (loadedCuts.length > 0) {
          const poloCuts = loadedCuts.filter((c) => !c.name.toLowerCase().includes('hoodie'));
          const defCuts = (poloCuts.length > 0 ? poloCuts : [loadedCuts[0]]).map((c) => c.id);
          setValue('cutIds', defCuts);
          setValue('cutId', defCuts[0]);
        }
        if (loadedColors[0]?.id) {
          setValue('colorVariants', [{ colorId: loadedColors[0].id, imageUrl: '' }]);
          setValue('colorId', loadedColors[0].id);
        }
      } catch (err) {
        console.error('Error al cargar datos maestros:', err);
      }
    }
    loadMasterAndEvents();
  }, [router, setValue]);

  const handleSizeToggle = (sizeId: string) => {
    const current = [...selectedSizeIds];
    const updated = current.includes(sizeId)
      ? current.filter((id) => id !== sizeId)
      : [...current, sizeId];
    setValue('sizeIds', updated, { shouldValidate: true });
  };

  const onSubmit = async (data: CreateProductFormData) => {
    setServerFeedback(null);
    try {
      const cleanedVariants = data.colorVariants.map((v) => {
        const imgs = Array.from(new Set((v.galleryImages || []).map((u) => u.trim()).filter(Boolean)));
        const cover = imgs[0] || v.imageUrl?.trim() || null;
        return { colorId: v.colorId, imageUrl: cover, galleryImages: imgs.length > 0 ? imgs : cover ? [cover] : [] };
      });
      const cleanedGallery = Array.from(new Set((data.galleryImages || []).map((u) => u.trim()).filter(Boolean)));
      const firstImg = cleanedVariants.find((v) => v.imageUrl)?.imageUrl || undefined;
      const resolvedRefImg = cleanedGallery[0] || data.imageUrl?.trim() || firstImg;
      const responseData = await catalogApi.createProduct(
        {
          name: data.name.trim(),
          description: data.description?.trim() || '',
          basePrice: Number(data.basePrice),
          concertEventId: data.concertEventId?.trim() || undefined,
          cutId: data.cutIds[0],
          cutIds: data.cutIds,
          colorId: cleanedVariants[0]?.colorId || undefined,
          colorVariants: cleanedVariants,
          sizeIds: data.sizeIds,
          imageUrl: resolvedRefImg,
          galleryImages: cleanedGallery,
        },
        authToken,
      );
      setServerFeedback({
        type: 'success',
        text: `¡Prenda '${responseData?.product?.name || data.name.trim()}' publicada exitosamente en el catálogo!`,
      });
      reset();
    } catch (err: unknown) {
      setServerFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Error inesperado al conectar con el servidor.',
      });
    }
  };

  return (
    <div className="min-h-screen bg-white text-[#121212] font-sans selection:bg-neutral-900 selection:text-white overflow-x-clip">
      <header className="border-b border-[#e8e8e8] bg-white sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 h-16 sm:h-20 flex items-center justify-between gap-3">
          <button onClick={() => router.push('/admin/production')} className="text-left cursor-pointer shrink-0">
            <span className="text-xl sm:text-2xl font-extrabold tracking-[-0.04em] uppercase block leading-none">AMIAS</span>
            <span className="text-[9px] sm:text-[10px] tracking-[0.2em] sm:tracking-[0.25em] text-neutral-400 uppercase font-sans mt-1 block">Textile Studio Lima</span>
          </button>

          <div className="flex items-center gap-4 sm:gap-6">
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-neutral-100 border border-neutral-200 rounded-full text-xs font-semibold text-neutral-600 uppercase">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Alta de Prendas (ADMIN)</span>
            </div>
            <button
              onClick={() => {
                logout();
                router.replace('/login');
              }}
              className="text-xs uppercase tracking-wider font-bold text-neutral-500 hover:text-red-600 transition flex items-center gap-1.5 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Cerrar Sesión</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-6 sm:space-y-8">
        <button
          onClick={() => router.push('/admin/production')}
          className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-neutral-600 hover:text-neutral-950 transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Volver a Consola de Taller</span>
        </button>

        <div className="border-b border-[#e8e8e8] pb-4 text-center sm:text-left">
          <span className="text-[11px] uppercase tracking-widest font-bold text-neutral-400 block">
            MÓDULO 2 — PUBLICACIÓN DE PRENDAS
          </span>
          <h1 className="text-xl sm:text-2xl font-bold uppercase tracking-tight text-[#121212] flex items-center justify-center sm:justify-start gap-2 mt-1">
            <Package className="w-5 h-5 sm:w-6 sm:h-6 text-neutral-800 shrink-0" />
            Publicar Nueva Prenda en Catálogo
          </h1>
        </div>

        {serverFeedback && (
          <div className={`p-4 border text-xs font-semibold flex items-center gap-2 rounded-2xl ${serverFeedback.type === 'success' ? 'bg-emerald-50 border-emerald-300 text-emerald-800' : 'bg-red-50 border-red-300 text-red-800'}`}>
            {serverFeedback.type === 'success' ? <Check className="w-4 h-4 text-emerald-600" /> : <AlertCircle className="w-4 h-4 text-red-600" />}
            <span>{serverFeedback.text}</span>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 border border-[#e8e8e8] p-4 sm:p-8 rounded-2xl shadow-sm bg-white">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="sm:col-span-2 space-y-1.5">
              <label className="text-xs uppercase tracking-wider font-bold text-neutral-700 flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5 text-neutral-500" />
                Nombre de la Prenda *
              </label>
              <input
                type="text"
                {...register('name')}
                placeholder="Ej. Polo Boxy Oversize Spheres Tour 2026"
                className="w-full px-3.5 py-3 border border-[#cccccc] text-xs focus:outline-none focus:border-[#121212] rounded-xl"
              />
              {errors.name && <p className="text-[11px] text-red-600 font-semibold">{errors.name.message}</p>}
            </div>

            <div className="space-y-1.5">
              <label className="text-xs uppercase tracking-wider font-bold text-neutral-700 block">Precio (S/) *</label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                {...register('basePrice')}
                placeholder="55.00"
                className="w-full px-3.5 py-3 border border-[#cccccc] text-xs focus:outline-none focus:border-[#121212] rounded-xl"
              />
              {errors.basePrice && <p className="text-[11px] text-red-600 font-semibold">{errors.basePrice.message}</p>}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs uppercase tracking-wider font-bold text-neutral-700 block">Descripción Corta (Opcional)</label>
            <textarea
              rows={2}
              {...register('description')}
              placeholder="Ej. Confeccionado en tejido peinado reactivo 24/1 de 240g de máxima densidad."
              className="w-full px-3.5 py-2.5 border border-[#cccccc] text-xs focus:outline-none focus:border-[#121212] rounded-xl"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs uppercase tracking-wider font-bold text-neutral-700 block">Gira / Evento / Colección (Opcional)</label>
            <select
              {...register('concertEventId')}
              className="w-full px-3.5 py-3 border border-[#cccccc] text-xs focus:outline-none focus:border-[#121212] bg-white rounded-xl"
            >
              <option value="">Colección Permanente (Sin evento)</option>
              {events.map((event) => (
                <option key={event.id} value={event.id}>
                  {event.name} ({event.eventType === 'SPECIAL_EVENT' ? 'Evento Especial' : event.venue || 'Concierto'})
                </option>
              ))}
            </select>
          </div>

          <ProductVariantsConfigurator
            cuts={cuts}
            selectedCutIds={selectedCutIds}
            onChangeCutIds={(ids) => { setValue('cutIds', ids, { shouldValidate: true }); setValue('cutId', ids[0] || ''); }}
            cutsError={errors.cutIds?.message}
            colors={colors}
            colorVariants={selectedVariants}
            onChangeColorVariants={(vars) => { setValue('colorVariants', vars, { shouldValidate: true }); setValue('colorId', vars[0]?.colorId || ''); }}
            colorsError={errors.colorVariants?.message}
          />

          <ProductPhotosPanel
            colors={colors}
            colorVariants={selectedVariants}
            onChangeColorVariants={(vars) => { setValue('colorVariants', vars, { shouldValidate: true }); setValue('colorId', vars[0]?.colorId || ''); }}
            referenceImages={referenceImages}
            onChangeReferenceImages={(imgs) => { setValue('galleryImages', imgs, { shouldValidate: true }); setValue('imageUrl', imgs[0] || '', { shouldValidate: true }); }}
            photosError={errors.galleryImages?.message as string | undefined}
          />

          <ProductSizesSelector
            sizes={sizes}
            selectedSizeIds={selectedSizeIds}
            onToggleSize={handleSizeToggle}
            errorMessage={errors.sizeIds?.message}
          />

          <button
            type="submit"
            disabled={isSubmitting}
            className="btn-dawn-primary w-full py-4 text-xs font-bold uppercase tracking-[0.15em] flex items-center justify-center gap-2 transition active:scale-95 disabled:opacity-50 cursor-pointer"
          >
            <span>{isSubmitting ? 'Publicando Prenda...' : 'Publicar Prenda en Catálogo'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </main>
    </div>
  );
}
