import React from 'react';
import { MapPin, Save } from 'lucide-react';
import { ProfileTabKey } from '../types/profile.types';
import { ProfileAccountSecurityCard } from './ProfileAccountSecurityCard';
import { TwoFactorSetupCard } from '../../auth/components/TwoFactorSetupCard';
import { DeliverySelectorSection } from '../../../components/delivery/DeliverySelectorSection';
import { DeliveryFormValues } from '../../../lib/delivery/delivery-policy';

interface ProfilePreferencesSubtabsProps {
  activeTab: ProfileTabKey;
  cuts: { id: string; name: string; grammageGsm: number }[];
  sizes: { id: string; label: string; chestCm: number; lengthCm: number; shoulderCm: number }[];
  selectedCutId: string;
  selectedSizeId: string;
  currentSelectedSizeObj?: {
    id: string;
    label: string;
    chestCm: number;
    lengthCm: number;
    shoulderCm: number;
  } | null;
  currentEmail: string;
  isUpdatingSecurity: boolean;
  formName: string;
  formAlias: string;
  formPhone: string;
  deliveryForm: DeliveryFormValues;
  onChangeCutId: (val: string) => void;
  onChangeSizeId: (val: string) => void;
  onChangeName: (val: string) => void;
  onChangeAlias: (val: string) => void;
  onChangePhone: (val: string) => void;
  onChangeDeliveryForm: (next: DeliveryFormValues) => void;
  onSavePreferences: (type: 'sizing' | 'personal' | 'address') => void;
  onUpdateCredentials: (payload: {
    currentPassword: string;
    newEmail?: string;
    newPassword?: string;
  }) => Promise<boolean>;
}

export const ProfilePreferencesSubtabs: React.FC<ProfilePreferencesSubtabsProps> = ({
  activeTab,
  cuts,
  sizes,
  selectedCutId,
  selectedSizeId,
  currentSelectedSizeObj,
  currentEmail,
  isUpdatingSecurity,
  formName,
  formAlias,
  formPhone,
  deliveryForm,
  onChangeCutId,
  onChangeSizeId,
  onChangeName,
  onChangeAlias,
  onChangePhone,
  onChangeDeliveryForm,
  onSavePreferences,
  onUpdateCredentials,
}) => {
  if (activeTab === 'sizing') {
    return (
      <div className="border border-[#e8e8e8] p-4 sm:p-6 lg:p-8 bg-white rounded-3xl space-y-6 shadow-sm">
        <div className="text-center sm:text-left">
          <span className="text-[11px] font-mono text-neutral-400 uppercase tracking-widest block font-bold">
            PATRONAJE TEXTIL ANATÓMICO
          </span>
          <h2 className="text-xl font-bold uppercase text-[#121212] mt-0.5">Medidas Guardadas</h2>
          <p className="text-xs text-neutral-500 mt-1">
            El personalizador aplicará estas medidas automáticamente al abrir o configurar un nuevo diseño.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="space-y-1">
            <label className="block text-[11px] uppercase tracking-wider font-bold text-neutral-700">
              Corte Habitual
            </label>
            <select
              value={selectedCutId}
              onChange={(e) => onChangeCutId(e.target.value)}
              className="w-full px-3.5 py-3 border border-[#cccccc] rounded-xl bg-white text-xs font-semibold focus:outline-none focus:border-[#121212]"
            >
              <option value="">-- Selecciona un Corte --</option>
              {cuts.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.grammageGsm}g)
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="block text-[11px] uppercase tracking-wider font-bold text-neutral-700">
              Talla Base
            </label>
            <select
              value={selectedSizeId}
              onChange={(e) => onChangeSizeId(e.target.value)}
              className="w-full px-3.5 py-3 border border-[#cccccc] rounded-xl bg-white text-xs font-semibold focus:outline-none focus:border-[#121212]"
            >
              <option value="">-- Selecciona una Talla --</option>
              {sizes.map((s) => (
                <option key={s.id} value={s.id}>
                  Talla {s.label} ({s.chestCm} × {s.lengthCm} cm)
                </option>
              ))}
            </select>
          </div>
        </div>

        {currentSelectedSizeObj && (
          <div className="p-5 bg-[#fafafa] border border-[#e8e8e8] rounded-2xl space-y-3 text-xs">
            <span className="font-bold uppercase tracking-wider text-neutral-900 block">
              Medidas de referencia de tu talla {currentSelectedSizeObj.label} seleccionada:
            </span>
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="bg-white p-3 border border-[#e8e8e8] rounded-xl shadow-xs">
                <span className="text-[10px] text-neutral-400 block uppercase font-bold">
                  Ancho Pecho
                </span>
                <strong className="text-base text-neutral-900 font-mono">
                  {currentSelectedSizeObj.chestCm} cm
                </strong>
              </div>
              <div className="bg-white p-3 border border-[#e8e8e8] rounded-xl shadow-xs">
                <span className="text-[10px] text-neutral-400 block uppercase font-bold">
                  Largo Total
                </span>
                <strong className="text-base text-neutral-900 font-mono">
                  {currentSelectedSizeObj.lengthCm} cm
                </strong>
              </div>
              <div className="bg-white p-3 border border-[#e8e8e8] rounded-xl shadow-xs">
                <span className="text-[10px] text-neutral-400 block uppercase font-bold">
                  Caída Hombro
                </span>
                <strong className="text-base text-neutral-900 font-mono">
                  {currentSelectedSizeObj.shoulderCm} cm
                </strong>
              </div>
            </div>
          </div>
        )}

        <button
          onClick={() => onSavePreferences('sizing')}
          className="btn-dawn-primary w-full sm:w-auto justify-center px-6 py-3 text-xs font-bold uppercase tracking-wider inline-flex items-center gap-2 cursor-pointer"
        >
          <Save className="w-4 h-4" />
          <span>Guardar Talla Predeterminada</span>
        </button>
      </div>
    );
  }

  if (activeTab === 'personal') {
    return (
      <div className="space-y-6">
        <div className="border border-[#e8e8e8] p-4 sm:p-6 lg:p-8 bg-white rounded-3xl space-y-6 shadow-sm">
          <h2 className="font-display text-lg sm:text-xl font-semibold text-[#121212] text-center sm:text-left">
            Datos Personales
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-sans">
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <label className="block text-[11px] uppercase tracking-wider font-semibold text-neutral-700">
                  Alias en Barra
                </label>
                <span className="text-[10px] font-mono text-neutral-400">{formAlias.length}/16</span>
              </div>
              <input
                type="text"
                maxLength={16}
                placeholder="Ej. Leonid"
                value={formAlias}
                onChange={(e) => onChangeAlias(e.target.value.slice(0, 16))}
                className="w-full px-3.5 py-3 border border-[#cccccc] text-xs focus:outline-none focus:border-[#C9A45C] rounded-xl"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-[11px] uppercase tracking-wider font-semibold text-neutral-700">
                Nombre Completo
              </label>
              <input
                type="text"
                value={formName}
                onChange={(e) => onChangeName(e.target.value)}
                className="w-full px-3.5 py-3 border border-[#cccccc] text-xs focus:outline-none focus:border-[#C9A45C] rounded-xl"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-[11px] uppercase tracking-wider font-semibold text-neutral-700">
                WhatsApp de Contacto
              </label>
              <input
                type="tel"
                value={formPhone}
                onChange={(e) => onChangePhone(e.target.value)}
                className="w-full px-3.5 py-3 border border-[#cccccc] text-xs focus:outline-none focus:border-[#C9A45C] rounded-xl font-mono"
              />
            </div>
          </div>

          <button
            onClick={() => onSavePreferences('personal')}
            className="btn-dawn-primary w-full sm:w-auto justify-center px-6 py-3 text-xs font-bold uppercase tracking-wider inline-flex items-center gap-2 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>Actualizar Datos</span>
          </button>
        </div>

        <ProfileAccountSecurityCard
          currentEmail={currentEmail}
          isUpdating={isUpdatingSecurity}
          onUpdateCredentials={onUpdateCredentials}
        />

        <TwoFactorSetupCard />
      </div>
    );
  }

  if (activeTab === 'address') {
    return (
      <div className="border border-[#e8e8e8] p-6 sm:p-8 lg:p-10 bg-white rounded-3xl shadow-sm">
        <div className="max-w-2xl mx-auto space-y-6">
          <div className="text-center border-b border-[#f0f0f0] pb-5 space-y-1.5">
            <span className="text-[10px] font-mono uppercase tracking-[0.18em] text-[#9A7634] font-bold inline-flex items-center justify-center gap-1.5">
              <MapPin className="w-3.5 h-3.5" />
              <span>COBERTURA Y DESPACHO</span>
            </span>
            <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#121212]">
              Dirección y Modalidad de Entrega
            </h2>
            <p className="text-xs text-neutral-500 max-w-md mx-auto">
              Elige envío en Lima por motorizado (S/ 12) o envío a provincia / otros distritos por agencia Shalom.
            </p>
          </div>

          <DeliverySelectorSection values={deliveryForm} onChange={onChangeDeliveryForm} />

          <div className="flex justify-center pt-1">
            <button
              onClick={() => onSavePreferences('address')}
              className="btn-dawn-primary min-w-[240px] h-11 px-7 text-xs font-bold uppercase tracking-wider inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>Guardar Dirección</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return null;
};
