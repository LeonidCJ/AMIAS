'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { X, AlertCircle } from 'lucide-react';
import { catalogApi, inventoryApi } from '../../../lib/api';
import { getErrorMessage } from '../../../lib/utils/error-message';
import { ProductItem } from '../CatalogTab';
import { ProductSizesSelector, TextileSizeOption } from '../../../features/catalog-admin/components/ProductSizesSelector';
import { ProductVariantsConfigurator } from '../../../features/catalog-admin/components/ProductVariantsConfigurator';
import {
  ConcertEventOption,
  TextileColorOption,
  TextileCutOption,
  createProductFormSchema,
  CreateProductFormData,
  buildProductPayloadFromForm,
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

  const initialCutIds =
    initialProduct?.cuts && initialProduct.cuts.length > 0
      ? initialProduct.cuts.map((c) => c.id)
      : initialProduct?.cutId
        ? [initialProduct.cutId]
        : [];

  const initialGalleryImages =
    initialProduct?.galleryImages && initialProduct.galleryImages.length > 0
      ? initialProduct.galleryImages
      : initialProduct?.imageUrl
        ? [initialProduct.imageUrl]
        : [];

  const initialColorVariants =
    initialProduct?.colorVariants && initialProduct.colorVariants.length > 0
      ? initialProduct.colorVariants.map((v) => {
          const imgs =
            v.galleryImages && v.galleryImages.length > 0
              ? v.galleryImages
              : v.imageUrl
                ? [v.imageUrl]
                : [];
          return { colorId: v.colorId, imageUrl: imgs[0] || '', galleryImages: imgs };
        })
      : initialProduct?.colorId
        ? [{ colorId: initialProduct.colorId, imageUrl: initialProduct.imageUrl || '', galleryImages: initialProduct.imageUrl ? [initialProduct.imageUrl] : [] }]
        : [];

  const {
    register, handleSubmit, setValue, watch, formState: { errors, isSubmitting },
  } = useForm<CreateProductFormData>({
    resolver: zodResolver(createProductFormSchema),
    defaultValues: {
      name: initialProduct?.name || '',
      description: initialProduct?.description || '',
      basePrice: initialProduct?.basePrice ?? 60,
      concertEventId: initialProduct?.concertEventId || '',
      cutId: initialProduct?.cutId || '',
      cutIds: initialCutIds,
      colorId: initialProduct?.colorId || '',
      colorVariants: initialColorVariants,
      sizeIds: initialProduct?.sizes?.map((s) => s.sizeId) || [],
      imageUrl: initialGalleryImages[0] || '',
      galleryImages: initialGalleryImages,
    },
  });

  const selectedSizeIds = watch('sizeIds') || [];
  const selectedCutIds = watch('cutIds') || [];
  const selectedVariants = watch('colorVariants') || [];
  const referenceImages = watch('galleryImages') || [];
  const initialSelectionRef = useRef({ hasCuts: initialCutIds.length > 0, hasColors: initialColorVariants.length > 0, hasSizes: Boolean(initialProduct?.sizes?.length) });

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
        const colorsData: TextileColorOption[] = paramsData.colors || [];
        const sizesData: TextileSizeOption[] = paramsData.sizes || [];
        setCuts(cutsData);
        setColors(colorsData);
        setSizes(sizesData);

        const initial = initialSelectionRef.current;
        if (!initial.hasCuts && cutsData.length > 0) {
          const poloCuts = cutsData.filter((c) => !c.name.toLowerCase().includes('hoodie'));
          const defaultCutIds = (poloCuts.length > 0 ? poloCuts : [cutsData[0]]).map((c) => c.id);
          setValue('cutIds', defaultCutIds);
          setValue('cutId', defaultCutIds[0]);
        }
        if (!initial.hasColors && colorsData.length > 0) {
          setValue('colorVariants', [{ colorId: colorsData[0].id, imageUrl: '' }]);
          setValue('colorId', colorsData[0].id);
        }
        if (!initial.hasSizes && sizesData.length > 0) {
          setValue('sizeIds', sizesData.map((s) => s.id));
        }
      } catch {
        if (isMounted) setSubmitError('No se pudieron cargar los selectores maestros del taller.');
      } finally {
        if (isMounted) setLoadingParams(false);
      }
    }
    fetchParameters();
    return () => {
      isMounted = false;
    };
  }, [setValue]);

  const handleSizeToggle = (sizeId: string) => {
    const updated = selectedSizeIds.includes(sizeId)
      ? selectedSizeIds.filter((id) => id !== sizeId)
      : [...selectedSizeIds, sizeId];
    setValue('sizeIds', updated, { shouldValidate: true });
  };

  const onSubmit = async (data: CreateProductFormData) => {
    setSubmitError(null);
    try {
      const payload = buildProductPayloadFromForm(data);
      const responseData = isEditing && initialProduct
        ? await catalogApi.updateProduct(initialProduct.id, payload, authToken)
        : await catalogApi.createProduct(
            { ...payload, concertEventId: payload.concertEventId || undefined, imageUrl: payload.imageUrl || undefined },
            authToken,
          );
      onSuccess(responseData?.product?.name || data.name.trim(), isEditing);
      onClose();
    } catch (err: unknown) {
      setSubmitError(getErrorMessage(err, 'Error inesperado al guardar la prenda.'));
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-[2px] z-50 flex items-center justify-center p-4 font-sans">
      <div className="bg-white border-2 border-[#121212] rounded-3xl w-full max-w-2xl p-6 sm:p-8 relative space-y-5 shadow-2xl max-h-[92vh] overflow-y-auto">
        <button type="button" onClick={onClose} className="absolute top-6 right-6 text-neutral-400 hover:text-neutral-950 cursor-pointer">
          <X className="w-5 h-5" />
        </button>

        <div className="border-b border-[#e8e8e8] pb-3">
          <span className="text-[10px] font-mono uppercase tracking-widest text-neutral-400 font-bold block">
            {isEditing ? 'EDICIÓN DE MODELO Y VARIANTES' : 'ALTA DE MODELO Y VARIANTES'}
          </span>
          <h2 className="text-xl font-bold uppercase tracking-tight text-[#121212] mt-0.5">
            {isEditing ? 'Editar Prenda y Colores' : 'Publicar Modelo de Prenda'}
          </h2>
          <p className="text-xs text-neutral-500 mt-0.5">
            Asocia todos los cortes y colores disponibles del mismo modelo con el mismo precio base.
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
              <label className="block text-[11px] uppercase tracking-wider font-semibold text-neutral-700">Nombre del Modelo *</label>
              <input
                type="text"
                {...register('name')}
                placeholder="Ej. Polo After Hours Tour 2026"
                className="w-full px-3.5 py-2.5 border border-[#cccccc] rounded-xl text-xs focus:outline-none focus:border-[#121212]"
              />
              {errors.name && <p className="text-[11px] text-red-600 font-semibold">{errors.name.message}</p>}
            </div>

            <div className="space-y-1">
              <label className="block text-[11px] uppercase tracking-wider font-semibold text-neutral-700">Evento / Colección (Opcional)</label>
              <select
                {...register('concertEventId')}
                disabled={loadingParams}
                className="w-full px-3.5 py-2.5 border border-[#cccccc] rounded-xl bg-white text-xs font-semibold focus:outline-none focus:border-[#121212]"
              >
                <option value="">Colección Permanente (Sin evento)</option>
                {events.map((evt) => (
                  <option key={evt.id} value={evt.id}>
                    {evt.name} ({evt.eventType === 'SPECIAL_EVENT' ? 'Evento Especial' : evt.venue || 'Concierto'})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1">
              <label className="block text-[11px] uppercase tracking-wider font-semibold text-neutral-700">Precio Base (S/) *</label>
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
              <input
                type="text"
                {...register('description')}
                placeholder="Ej. Algodón Peruano Reactivo 24/1 con estampado DTF de alta densidad"
                className="w-full px-3.5 py-2.5 border border-[#cccccc] rounded-xl text-xs focus:outline-none focus:border-[#121212]"
              />
            </div>
          </div>

          <ProductVariantsConfigurator
            cuts={cuts}
            selectedCutIds={selectedCutIds}
            onChangeCutIds={(ids) => {
              setValue('cutIds', ids, { shouldValidate: true });
              setValue('cutId', ids[0] || '');
            }}
            cutsError={errors.cutIds?.message}
            colors={colors}
            colorVariants={selectedVariants}
            onChangeColorVariants={(vars) => {
              setValue('colorVariants', vars, { shouldValidate: true });
              setValue('colorId', vars[0]?.colorId || '');
            }}
            colorsError={errors.colorVariants?.message}
            referenceImages={referenceImages}
            onChangeReferenceImages={(imgs) => {
              setValue('galleryImages', imgs, { shouldValidate: true });
              setValue('imageUrl', imgs[0] || '', { shouldValidate: true });
            }}
            disabled={loadingParams}
          />

          <ProductSizesSelector
            sizes={sizes}
            selectedSizeIds={selectedSizeIds}
            onToggleSize={handleSizeToggle}
            errorMessage={errors.sizeIds?.message}
          />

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
