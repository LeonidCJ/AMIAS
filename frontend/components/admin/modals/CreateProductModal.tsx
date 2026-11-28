'use client';

import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { X, AlertCircle } from 'lucide-react';
import { catalogApi, inventoryApi } from '../../../lib/api';
import { ProductItem } from '../CatalogTab';
import { ProductSizesSelector, TextileSizeOption } from '../../../features/catalog-admin/components/ProductSizesSelector';
import { ProductImagePicker } from '../../../features/catalog-admin/components/ProductImagePicker';
import { ProductColorSelect } from '../../../features/catalog-admin/components/ProductColorSelect';
import {
  ConcertEventOption, TextileColorOption, TextileCutOption,
  createProductFormSchema, CreateProductFormData,
} from '../../../features/catalog-admin/schemas/product-form.schema';

export interface CreateProductModalProps {
  authToken: string;
  apiBase: string;
  initialProduct?: ProductItem | null;
  onSuccess: (productName: string, isEdit?: boolean) => void;
  onClose: () => void;
}

export const CreateProductModal: React.FC<CreateProductModalProps> = ({
  authToken,
  initialProduct = null,
  onSuccess,
  onClose,
}) => {
  const isEditing = Boolean(initialProduct);
  const [events, setEvents] = useState<ConcertEventOption[]>([]);
  const [cuts, setCuts] = useState<TextileCutOption[]>([]);
  const [colors, setColors] = useState<TextileColorOption[]>([]);
  const [sizes, setSizes] = useState<TextileSizeOption[]>([]);
  const [loadingParams, setLoadingParams] = useState(true);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    register, handleSubmit, setValue, watch,
    formState: { errors, isSubmitting },
  } = useForm<CreateProductFormData>({
    resolver: zodResolver(createProductFormSchema),
    defaultValues: {
      name: initialProduct?.name || '',
      description: initialProduct?.description || '',
      basePrice: initialProduct?.basePrice ?? 60,
      concertEventId: initialProduct?.concertEventId || '',
      cutId: initialProduct?.cutId || '',
      colorId: initialProduct?.colorId || '',
      sizeIds: initialProduct?.sizes?.map((s) => s.sizeId) || [],
      imageUrl: initialProduct?.imageUrl || '',
    },
  });

  const selectedSizeIds = watch('sizeIds') || [];
  const selectedColorId = watch('colorId') || '';
  const imageUrlValue = watch('imageUrl') || '';

  useEffect(() => {
    let isMounted = true;

    async function fetchParameters() {
      try {
        setLoadingParams(true);
        const [eventsData, paramsData] = await Promise.all([
          catalogApi.getConcertEvents().catch(() => []),
          inventoryApi.getParameters().catch(() => ({ cuts: [], colors: [], sizes: [] })),
        ]);

        if (!isMounted) return;

        setEvents(eventsData);

        const cutsData: TextileCutOption[] = paramsData.cuts || [];
        setCuts(cutsData);
        if (!initialProduct?.cutId && cutsData.length > 0) setValue('cutId', cutsData[0].id);

        const colorsData: TextileColorOption[] = paramsData.colors || [];
        setColors(colorsData);
        if (!initialProduct?.colorId && colorsData.length > 0) setValue('colorId', colorsData[0].id);

        const sizesData: TextileSizeOption[] = paramsData.sizes || [];
        setSizes(sizesData);
        if ((!initialProduct?.sizes || initialProduct.sizes.length === 0) && sizesData.length > 0) {
          setValue('sizeIds', sizesData.map((s) => s.id));
        }
      } catch {
        if (isMounted) {
          setSubmitError('No se pudieron cargar los selectores maestros del taller.');
        }
      } finally {
        if (isMounted) {
          setLoadingParams(false);
        }
      }
    }

    fetchParameters();
    return () => {
      isMounted = false;
    };
  }, [setValue]);

  const handleSizeToggle = (sizeId: string) => {
    const current = [...selectedSizeIds];
    const updated = current.includes(sizeId)
      ? current.filter((id) => id !== sizeId)
      : [...current, sizeId];
    setValue('sizeIds', updated, { shouldValidate: true });
  };

  const onSubmit = async (data: CreateProductFormData) => {
    setSubmitError(null);
    try {
      const payload = {
        name: data.name.trim(),
        description: data.description?.trim() || '',
        basePrice: Number(data.basePrice),
        concertEventId: data.concertEventId?.trim() || '',
        cutId: data.cutId,
        colorId: data.colorId,
        sizeIds: data.sizeIds,
        imageUrl: data.imageUrl?.trim() || '',
      };

      const responseData = isEditing && initialProduct
        ? await catalogApi.updateProduct(initialProduct.id, payload, authToken)
        : await catalogApi.createProduct(
            { ...payload, concertEventId: payload.concertEventId || undefined, imageUrl: payload.imageUrl || undefined },
            authToken,
          );

      onSuccess(responseData?.product?.name || data.name.trim(), isEditing);
      onClose();
    } catch (err: any) {
      setSubmitError(err.message || 'Error inesperado al guardar la prenda.');
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-[2px] z-50 flex items-center justify-center p-4 font-sans">
      <div className="bg-white border-2 border-[#121212] rounded-3xl w-full max-w-2xl p-6 sm:p-8 relative space-y-6 shadow-2xl max-h-[90vh] overflow-y-auto">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-6 right-6 text-neutral-400 hover:text-neutral-950 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="border-b border-[#e8e8e8] pb-3">
          <span className="text-[10px] font-mono uppercase tracking-widest text-neutral-400 font-bold block">
            {isEditing ? 'EDICIÓN DE PRENDA PUBLICADA' : 'ALTA RESTRINGIDA DE PRENDAS'}
          </span>
          <h2 className="text-xl font-bold uppercase tracking-tight text-[#121212] mt-0.5">
            {isEditing ? 'Editar Prenda e Imagen' : 'Crear Prenda para Catálogo'}
          </h2>
          <p className="text-xs text-neutral-500 mt-0.5">
            Solo permite seleccionar conciertos, siluetas y tallas previamente autorizados.
          </p>
        </div>

        {submitError && (
          <div className="p-3.5 bg-red-50 border border-red-300 rounded-xl text-red-800 text-xs font-semibold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
            <span>{submitError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 font-sans text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="block text-[11px] uppercase tracking-wider font-semibold text-neutral-700">Nombre de la Prenda *</label>
              <input
                type="text"
                {...register('name')}
                placeholder="Ej. Polo Boxy After Hours Tour"
                className="w-full px-3.5 py-2.5 border border-[#cccccc] rounded-xl text-xs focus:outline-none focus:border-[#121212]"
              />
              {errors.name && <p className="text-[11px] text-red-600 font-semibold">{errors.name.message}</p>}
            </div>

            <div className="space-y-1">
              <label className="block text-[11px] uppercase tracking-wider font-semibold text-neutral-700">Concierto / Colección (Opcional)</label>
              <select
                {...register('concertEventId')}
                disabled={loadingParams}
                className="w-full px-3.5 py-2.5 border border-[#cccccc] rounded-xl bg-white text-xs font-semibold focus:outline-none focus:border-[#121212]"
              >
                <option value="">Colección Permanente (Sin concierto)</option>
                {events.map((evt) => (
                  <option key={evt.id} value={evt.id}>{evt.name} ({evt.venue})</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="block text-[11px] uppercase tracking-wider font-semibold text-neutral-700">
                Silueta / Corte Registrado *
              </label>
              <select
                {...register('cutId')}
                disabled={loadingParams}
                className="w-full px-3.5 py-2.5 border border-[#cccccc] rounded-xl bg-white text-xs font-semibold focus:outline-none focus:border-[#121212]"
              >
                <option value="">-- Seleccionar Silueta --</option>
                {cuts.map((cut) => (
                  <option key={cut.id} value={cut.id}>
                    {cut.name} ({cut.grammageGsm}g)
                  </option>
                ))}
              </select>
              {errors.cutId && <p className="text-[11px] text-red-600 font-semibold">{errors.cutId.message}</p>}
            </div>

            <ProductColorSelect
              colors={colors}
              value={selectedColorId}
              disabled={loadingParams}
              onChange={(colorId) => setValue('colorId', colorId, { shouldValidate: true })}
              errorMessage={errors.colorId?.message}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1">
              <label className="block text-[11px] uppercase tracking-wider font-semibold text-neutral-700">
                Precio (S/) *
              </label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                {...register('basePrice')}
                placeholder="60.00"
                className="w-full px-3.5 py-2.5 border border-[#cccccc] rounded-xl text-xs font-mono focus:outline-none focus:border-[#121212]"
              />
              {errors.basePrice && <p className="text-[11px] text-red-600 font-semibold">{errors.basePrice.message}</p>}
            </div>

            <div className="sm:col-span-2 space-y-1">
              <label className="block text-[11px] uppercase tracking-wider font-semibold text-neutral-700">Descripción Corta (Opcional)</label>
              <input type="text" {...register('description')} placeholder="Ej. Algodón Peruano Reactivo 24/1 de 240g" className="w-full px-3.5 py-2.5 border border-[#cccccc] rounded-xl text-xs focus:outline-none focus:border-[#121212]" />
            </div>
          </div>

          <ProductImagePicker value={imageUrlValue} onChange={(val) => setValue('imageUrl', val, { shouldValidate: true })} />

          <ProductSizesSelector sizes={sizes} selectedSizeIds={selectedSizeIds} onToggleSize={handleSizeToggle} errorMessage={errors.sizeIds?.message} />

          <div className="pt-4 border-t border-[#f0f0f0] flex items-center justify-end gap-3">
            <button type="button" onClick={onClose} className="btn-dawn-secondary px-5 py-2.5 text-xs font-bold uppercase tracking-wider cursor-pointer">
              Cancelar
            </button>
            <button type="submit" disabled={isSubmitting || loadingParams} className="btn-dawn-primary px-6 py-2.5 text-xs font-bold uppercase tracking-wider cursor-pointer active:scale-95 disabled:opacity-50">
              {isSubmitting ? 'Guardando...' : isEditing ? 'Guardar Cambios' : 'Publicar Prenda'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
