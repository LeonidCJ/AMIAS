'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useForm, FieldErrors } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { X, AlertCircle, ArrowLeft, ArrowRight, Image as ImageIcon, SlidersHorizontal } from 'lucide-react';
import { catalogApi, inventoryApi } from '../../../lib/api';
import { getErrorMessage } from '../../../lib/utils/error-message';
import { ProductItem } from '../CatalogTab';
import { ProductSizesSelector, TextileSizeOption } from '../../../features/catalog-admin/components/ProductSizesSelector';
import { ProductVariantsConfigurator } from '../../../features/catalog-admin/components/ProductVariantsConfigurator';
import { ProductPhotosPanel } from '../../../features/catalog-admin/components/ProductPhotosPanel';
import {
  ConcertEventOption, TextileColorOption, TextileCutOption,
  createProductFormSchema, CreateProductFormData, buildProductPayloadFromForm,
} from '../../../features/catalog-admin/schemas/product-form.schema';

export type ProductModalTab = 'details' | 'photos';

export interface CreateProductModalProps {
  authToken: string;
  apiBase: string;
  initialProduct?: ProductItem | null;
  initialTab?: ProductModalTab;
  onSuccess: (productName: string, isEdit?: boolean) => void;
  onClose: () => void;
}

function resolveInitialProductForm(initialProduct: ProductItem | null) {
  const cutIds = initialProduct?.cuts?.length
    ? initialProduct.cuts.map((c) => c.id)
    : initialProduct?.cutId ? [initialProduct.cutId] : [];
  const galleryImages = initialProduct?.galleryImages?.length
    ? initialProduct.galleryImages
    : initialProduct?.imageUrl ? [initialProduct.imageUrl] : [];
  const colorVariants = initialProduct?.colorVariants?.length
    ? initialProduct.colorVariants.map((v) => {
        const imgs = v.galleryImages?.length ? v.galleryImages : v.imageUrl ? [v.imageUrl] : [];
        return { colorId: v.colorId, imageUrl: imgs[0] || '', galleryImages: imgs };
      })
    : initialProduct?.colorId
      ? [{ colorId: initialProduct.colorId, imageUrl: initialProduct.imageUrl || '', galleryImages: initialProduct.imageUrl ? [initialProduct.imageUrl] : [] }]
      : [];
  return { cutIds, galleryImages, colorVariants };
}

export const CreateProductModal: React.FC<CreateProductModalProps> = ({
  authToken,
  initialProduct = null,
  initialTab = 'details',
  onSuccess,
  onClose,
}) => {
  const isEditing = Boolean(initialProduct);
  const [activeTab, setActiveTab] = useState<ProductModalTab>(isEditing ? initialTab : 'details');
  const [events, setEvents] = useState<ConcertEventOption[]>([]);
  const [cuts, setCuts] = useState<TextileCutOption[]>([]);
  const [colors, setColors] = useState<TextileColorOption[]>([]);
  const [sizes, setSizes] = useState<TextileSizeOption[]>([]);
  const [loadingParams, setLoadingParams] = useState(true);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const init = resolveInitialProductForm(initialProduct);

  const {
    register, handleSubmit, setValue, watch, trigger, formState: { errors, isSubmitting },
  } = useForm<CreateProductFormData>({
    resolver: zodResolver(createProductFormSchema),
    defaultValues: {
      name: initialProduct?.name || '',
      description: initialProduct?.description || '',
      basePrice: initialProduct?.basePrice ?? 60,
      concertEventId: initialProduct?.concertEventId || '',
      cutId: initialProduct?.cutId || '',
      cutIds: init.cutIds,
      colorId: initialProduct?.colorId || '',
      colorVariants: init.colorVariants,
      sizeIds: initialProduct?.sizes?.map((s) => s.sizeId) || [],
      imageUrl: init.galleryImages[0] || '',
      galleryImages: init.galleryImages,
    },
  });

  const selectedSizeIds = watch('sizeIds') || [];
  const selectedCutIds = watch('cutIds') || [];
  const selectedVariants = watch('colorVariants') || [];
  const referenceImages = watch('galleryImages') || [];
  const initialSelectionRef = useRef({
    hasCuts: init.cutIds.length > 0,
    hasColors: init.colorVariants.length > 0,
    hasSizes: Boolean(initialProduct?.sizes?.length),
  });

  const totalPhotosCount =
    referenceImages.length +
    selectedVariants.reduce((sum, v) => sum + (v.galleryImages?.length || (v.imageUrl ? 1 : 0)), 0);

  const hasDetailsError = Boolean(
    errors.name || errors.basePrice || errors.cutIds || errors.colorVariants || errors.sizeIds,
  );
  const photosError = errors.galleryImages?.message as string | undefined;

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
          setValue('colorVariants', [{ colorId: colorsData[0].id, imageUrl: '', galleryImages: [] }]);
          setValue('colorId', colorsData[0].id);
        }
        if (!initial.hasSizes && sizesData.length > 0) {
          setValue('sizeIds', sizesData.map((s) => s.id));
        }
      } catch {
        if (isMounted) setSubmitError('No se pudieron cargar los parámetros del taller.');
      } finally {
        if (isMounted) setLoadingParams(false);
      }
    }
    fetchParameters();
    return () => { isMounted = false; };
  }, [setValue]);

  const handleSizeToggle = (sizeId: string) => {
    setValue('sizeIds', selectedSizeIds.includes(sizeId) ? selectedSizeIds.filter((id) => id !== sizeId) : [...selectedSizeIds, sizeId], { shouldValidate: true });
  };

  const handleGoToPhotos = async () => {
    const valid = await trigger(['name', 'basePrice', 'cutIds', 'colorVariants', 'sizeIds']);
    if (valid) setActiveTab('photos');
  };

  const onInvalid = (formErrors: FieldErrors<CreateProductFormData>) => {
    if (formErrors.name || formErrors.basePrice || formErrors.cutIds || formErrors.colorVariants || formErrors.sizeIds) {
      setActiveTab('details');
    } else if (formErrors.galleryImages) {
      setActiveTab('photos');
    }
  };

  const onSubmit = async (data: CreateProductFormData) => {
    setSubmitError(null);
    try {
      const payload = buildProductPayloadFromForm(data);
      const responseData = isEditing && initialProduct
        ? await catalogApi.updateProduct(initialProduct.id, payload, authToken)
        : await catalogApi.createProduct({ ...payload, concertEventId: payload.concertEventId || undefined, imageUrl: payload.imageUrl || undefined }, authToken);
      onSuccess(responseData?.product?.name || data.name.trim(), isEditing);
      onClose();
    } catch (err: unknown) {
      setSubmitError(getErrorMessage(err, 'Error inesperado al guardar la prenda.'));
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-[2px] z-50 flex items-center justify-center p-4 font-sans">
      <div className="bg-white border-2 border-[#121212] rounded-3xl w-full max-w-2xl p-6 sm:p-7 relative space-y-5 shadow-2xl max-h-[92vh] overflow-y-auto">
        <button type="button" onClick={onClose} aria-label="Cerrar" className="absolute top-6 right-6 text-neutral-400 hover:text-neutral-950 cursor-pointer">
          <X className="w-5 h-5" />
        </button>

        <div className="space-y-3 border-b border-[#efefef] pb-4">
          <h2 className="text-lg sm:text-xl font-bold tracking-tight text-[#121212]">
            {isEditing ? `Editar · ${initialProduct?.name}` : 'Nueva Prenda'}
          </h2>

          <div className="grid grid-cols-2 gap-1.5 p-1 bg-neutral-100 rounded-xl border border-[#e5e5e5]">
            <button type="button" onClick={() => setActiveTab('details')} className={`py-2 px-3 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-2 transition cursor-pointer ${activeTab === 'details' ? 'bg-[#121212] text-white shadow-2xs' : 'text-neutral-600 hover:text-black'}`}>
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>1. Datos</span>
              {hasDetailsError && <span className="w-2 h-2 rounded-full bg-red-500" />}
            </button>

            <button type="button" onClick={() => setActiveTab('photos')} className={`py-2 px-3 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-2 transition cursor-pointer ${activeTab === 'photos' ? 'bg-[#121212] text-white shadow-2xs' : 'text-neutral-600 hover:text-black'}`}>
              <ImageIcon className="w-3.5 h-3.5" />
              <span>2. Fotos</span>
              <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono ${activeTab === 'photos' ? 'bg-white/15 text-[#E6C987]' : totalPhotosCount > 0 ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-800'}`}>
                {totalPhotosCount}
              </span>
            </button>
          </div>
        </div>

        {submitError && (
          <div className="p-3 bg-red-50 border border-red-300 rounded-xl text-red-800 text-xs font-semibold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
            <span>{submitError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit, onInvalid)} className="space-y-4 font-sans text-xs">
          <div className="min-h-[395px]">
          {activeTab === 'details' ? (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="space-y-1">
                  <label className="block text-[11px] uppercase tracking-wider font-semibold text-neutral-700">Nombre *</label>
                  <input type="text" {...register('name')} placeholder="Ej. Polo After Hours Tour 2026" className="w-full px-3.5 py-2.5 border border-[#cccccc] rounded-xl text-xs focus:outline-none focus:border-[#121212]" />
                  {errors.name && <p className="text-[11px] text-red-600 font-semibold">{errors.name.message}</p>}
                </div>

                <div className="space-y-1">
                  <label className="block text-[11px] uppercase tracking-wider font-semibold text-neutral-700">Evento / Colección</label>
                  <select {...register('concertEventId')} disabled={loadingParams} className="w-full px-3.5 py-2.5 border border-[#cccccc] rounded-xl bg-white text-xs font-semibold focus:outline-none focus:border-[#121212]">
                    <option value="">Colección Permanente</option>
                    {events.map((evt) => (
                      <option key={evt.id} value={evt.id}>{evt.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div className="space-y-1">
                  <label className="block text-[11px] uppercase tracking-wider font-semibold text-neutral-700">Precio Base (S/) *</label>
                  <input type="number" step="0.01" min="0.01" {...register('basePrice')} placeholder="60.00" className="w-full px-3.5 py-2.5 border border-[#cccccc] rounded-xl text-xs font-mono focus:outline-none focus:border-[#121212]" />
                  {errors.basePrice && <p className="text-[11px] text-red-600 font-semibold">{errors.basePrice.message}</p>}
                </div>

                <div className="sm:col-span-2 space-y-1">
                  <label className="block text-[11px] uppercase tracking-wider font-semibold text-neutral-700">Descripción (opcional)</label>
                  <input type="text" {...register('description')} placeholder="Ej. Algodón peruano 20/1 con estampado DTF" className="w-full px-3.5 py-2.5 border border-[#cccccc] rounded-xl text-xs focus:outline-none focus:border-[#121212]" />
                </div>
              </div>

              <div className="p-4 rounded-2xl border border-[#ececec] bg-[#fafafa] space-y-4">
                <ProductVariantsConfigurator
                  cuts={cuts}
                  selectedCutIds={selectedCutIds}
                  onChangeCutIds={(ids) => { setValue('cutIds', ids, { shouldValidate: true }); setValue('cutId', ids[0] || ''); }}
                  cutsError={errors.cutIds?.message}
                  colors={colors}
                  colorVariants={selectedVariants}
                  onChangeColorVariants={(vars) => { setValue('colorVariants', vars, { shouldValidate: true }); setValue('colorId', vars[0]?.colorId || ''); }}
                  colorsError={errors.colorVariants?.message}
                  disabled={loadingParams}
                />
                <ProductSizesSelector sizes={sizes} selectedSizeIds={selectedSizeIds} onToggleSize={handleSizeToggle} errorMessage={errors.sizeIds?.message} />
              </div>
            </div>
          ) : (
            <ProductPhotosPanel
              colors={colors}
              colorVariants={selectedVariants}
              onChangeColorVariants={(vars) => { setValue('colorVariants', vars, { shouldValidate: true }); setValue('colorId', vars[0]?.colorId || ''); }}
              referenceImages={referenceImages}
              onChangeReferenceImages={(imgs) => { setValue('galleryImages', imgs, { shouldValidate: true }); setValue('imageUrl', imgs[0] || '', { shouldValidate: true }); }}
              photosError={photosError}
            />
          )}
          </div>

          <div className="pt-4 border-t border-[#f0f0f0] flex items-center justify-between gap-3">
            {!isEditing && activeTab === 'photos' ? (
              <button type="button" onClick={() => setActiveTab('details')} className="btn-dawn-secondary px-4 py-2.5 text-xs font-bold uppercase tracking-wider inline-flex items-center gap-1.5 cursor-pointer">
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Volver</span>
              </button>
            ) : (
              <button type="button" onClick={onClose} className="btn-dawn-secondary px-5 py-2.5 text-xs font-bold uppercase tracking-wider cursor-pointer">Cancelar</button>
            )}

            {!isEditing && activeTab === 'details' ? (
              <button type="button" onClick={handleGoToPhotos} disabled={loadingParams} className="btn-dawn-primary px-6 py-2.5 text-xs font-bold uppercase tracking-wider inline-flex items-center gap-1.5 cursor-pointer active:scale-95 disabled:opacity-50">
                <span>Siguiente: Fotos</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button type="submit" disabled={isSubmitting || loadingParams} className="btn-dawn-primary px-6 py-2.5 text-xs font-bold uppercase tracking-wider cursor-pointer active:scale-95 disabled:opacity-50">
                {isSubmitting ? 'Guardando...' : isEditing ? 'Guardar Cambios' : 'Publicar Prenda'}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};
