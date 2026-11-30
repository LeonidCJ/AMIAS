'use client';

import React from 'react';
import { Bike, Clock, MapPin, Package } from 'lucide-react';
import {
  DELIVERY_SCHEDULE_NOTICE,
  DeliveryFormValues,
  DeliveryMode,
  LIMA_COURIER_DISTRICTS,
  LIMA_COURIER_FEE,
} from '../../lib/delivery/delivery-policy';

interface DeliverySelectorSectionProps {
  values: DeliveryFormValues;
  onChange: (next: DeliveryFormValues) => void;
  requireForCheckout?: boolean;
}

export const DeliverySelectorSection: React.FC<DeliverySelectorSectionProps> = ({
  values,
  onChange,
  requireForCheckout = false,
}) => {
  const updateField = <K extends keyof DeliveryFormValues>(
    field: K,
    value: DeliveryFormValues[K],
  ) => {
    onChange({ ...values, [field]: value });
  };

  const handleModeChange = (mode: DeliveryMode) => {
    onChange({ ...values, deliveryMode: mode });
  };

  return (
    <div className="space-y-5 text-xs font-sans">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <button
          type="button"
          onClick={() => handleModeChange('LIMA_COURIER')}
          className={`p-4 rounded-2xl border text-left transition cursor-pointer flex flex-col justify-between gap-2 ${
            values.deliveryMode === 'LIMA_COURIER'
              ? 'border-[#121212] bg-[#121212] text-white shadow-sm'
              : 'border-[#d4d4d4] bg-white hover:border-[#C9A45C] text-[#121212]'
          }`}
        >
          <div className="flex items-center justify-between gap-2 w-full">
            <span className="inline-flex items-center gap-2 font-bold uppercase tracking-wider text-[11px]">
              <Bike
                className={`w-4 h-4 shrink-0 ${
                  values.deliveryMode === 'LIMA_COURIER' ? 'text-[#E6C987]' : 'text-[#9A7634]'
                }`}
              />
              <span>Lima · Motorizado</span>
            </span>
            <span
              className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold shrink-0 ${
                values.deliveryMode === 'LIMA_COURIER'
                  ? 'bg-[#E6C987] text-[#121212]'
                  : 'bg-amber-100 text-amber-900'
              }`}
            >
              S/ {LIMA_COURIER_FEE.toFixed(2)}
            </span>
          </div>
          <span
            className={`block text-[11px] ${
              values.deliveryMode === 'LIMA_COURIER' ? 'text-neutral-300' : 'text-neutral-500'
            }`}
          >
            13 distritos cubiertos · Tarifa fija
          </span>
        </button>

        <button
          type="button"
          onClick={() => handleModeChange('SHALOM')}
          className={`p-4 rounded-2xl border text-left transition cursor-pointer flex flex-col justify-between gap-2 ${
            values.deliveryMode === 'SHALOM'
              ? 'border-[#121212] bg-[#121212] text-white shadow-sm'
              : 'border-[#d4d4d4] bg-white hover:border-[#C9A45C] text-[#121212]'
          }`}
        >
          <div className="flex items-center justify-between gap-2 w-full">
            <span className="inline-flex items-center gap-2 font-bold uppercase tracking-wider text-[11px]">
              <Package
                className={`w-4 h-4 shrink-0 ${
                  values.deliveryMode === 'SHALOM' ? 'text-[#E6C987]' : 'text-[#9A7634]'
                }`}
              />
              <span>Provincia / Shalom</span>
            </span>
            <span
              className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold shrink-0 ${
                values.deliveryMode === 'SHALOM'
                  ? 'bg-[#E6C987] text-[#121212]'
                  : 'bg-neutral-100 text-neutral-700'
              }`}
            >
              Pago en destino
            </span>
          </div>
          <span
            className={`block text-[11px] ${
              values.deliveryMode === 'SHALOM' ? 'text-neutral-300' : 'text-neutral-500'
            }`}
          >
            Provincia u otro distrito de Lima
          </span>
        </button>
      </div>

      <div className="px-4 py-2.5 rounded-xl bg-amber-50/75 border border-[#C9A45C]/40 text-[11px] text-neutral-800 flex items-center justify-center text-center gap-2">
        <Clock className="w-3.5 h-3.5 text-[#9A7634] shrink-0" />
        <span>
          <strong>Horario de atención y entregas:</strong> {DELIVERY_SCHEDULE_NOTICE}
        </span>
      </div>

      {values.deliveryMode === 'LIMA_COURIER' ? (
        <div className="space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 items-start">
            <div className="space-y-1">
              <label className="block text-[11px] uppercase tracking-wider font-semibold text-neutral-700">
                Distrito en Lima (Motorizado — S/ 12){requireForCheckout ? ' *' : ''}
              </label>
              <select
                required={requireForCheckout}
                value={values.deliveryDistrict}
                onChange={(e) => updateField('deliveryDistrict', e.target.value)}
                className="w-full h-11 px-3.5 border border-[#cccccc] bg-white text-xs focus:outline-none focus:border-[#C9A45C] rounded-xl cursor-pointer"
              >
                <option value="">Selecciona tu distrito...</option>
                {LIMA_COURIER_DISTRICTS.map((district) => (
                  <option key={district} value={district}>
                    {district}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="block text-[11px] uppercase tracking-wider font-semibold text-neutral-700">
                Referencia de Despacho
              </label>
              <input
                type="text"
                value={values.deliveryReference}
                onChange={(e) => updateField('deliveryReference', e.target.value)}
                placeholder="Frente al parque, portón negro"
                className="w-full h-11 px-3.5 border border-[#cccccc] text-xs focus:outline-none focus:border-[#C9A45C] rounded-xl"
              />
            </div>

            <div className="space-y-1 sm:col-span-2">
              <label className="block text-[11px] uppercase tracking-wider font-semibold text-neutral-700">
                Dirección Exacta en Lima{requireForCheckout ? ' *' : ''}
              </label>
              <input
                type="text"
                required={requireForCheckout}
                value={values.deliveryAddress}
                onChange={(e) => updateField('deliveryAddress', e.target.value)}
                placeholder="Av. Próceres de la Independencia 1850, Dpto 402"
                className="w-full h-11 px-3.5 border border-[#cccccc] text-xs focus:outline-none focus:border-[#C9A45C] rounded-xl"
              />
            </div>
          </div>

          <p className="text-[11px] text-neutral-500 text-center">
            ¿Tu distrito no aparece en la lista? Elige la opción <strong>Provincia / Shalom</strong> arriba.
          </p>
        </div>
      ) : (
        <div className="space-y-3.5">
          <div className="p-3 rounded-xl bg-[#fafafa] border border-[#e5e5e5] text-[11px] text-neutral-600 flex items-start gap-2">
            <MapPin className="w-3.5 h-3.5 text-[#9A7634] shrink-0 mt-0.5" />
            <span>
              Ingresa los datos del titular que recogerá el paquete en agencia <strong>Shalom</strong>. El envío se paga directamente al recoger en agencia (S/ 0.00 en este pago web).
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div className="space-y-1">
              <label className="block text-[11px] uppercase tracking-wider font-semibold text-neutral-700">
                DNI{requireForCheckout ? ' *' : ''}
              </label>
              <input
                type="text"
                inputMode="numeric"
                maxLength={8}
                required={requireForCheckout}
                value={values.recipientDni}
                onChange={(e) =>
                  updateField('recipientDni', e.target.value.replace(/\D/g, '').slice(0, 8))
                }
                placeholder="8 dígitos"
                className="w-full px-3.5 py-3 border border-[#cccccc] text-xs font-mono focus:outline-none focus:border-[#C9A45C] rounded-xl"
              />
            </div>

            <div className="space-y-1 sm:col-span-2">
              <label className="block text-[11px] uppercase tracking-wider font-semibold text-neutral-700">
                Nombre Completo (Destinatario){requireForCheckout ? ' *' : ''}
              </label>
              <input
                type="text"
                required={requireForCheckout}
                value={values.recipientFullName}
                onChange={(e) => updateField('recipientFullName', e.target.value)}
                placeholder="Nombres y apellidos según DNI"
                className="w-full px-3.5 py-3 border border-[#cccccc] text-xs focus:outline-none focus:border-[#C9A45C] rounded-xl"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div className="space-y-1">
              <label className="block text-[11px] uppercase tracking-wider font-semibold text-neutral-700">
                Celular Shalom{requireForCheckout ? ' *' : ''}
              </label>
              <input
                type="tel"
                required={requireForCheckout}
                value={values.recipientPhone}
                onChange={(e) => updateField('recipientPhone', e.target.value)}
                placeholder="Ej. 987654321"
                className="w-full px-3.5 py-3 border border-[#cccccc] text-xs font-mono focus:outline-none focus:border-[#C9A45C] rounded-xl"
              />
            </div>

            <div className="space-y-1 sm:col-span-2">
              <label className="block text-[11px] uppercase tracking-wider font-semibold text-neutral-700">
                Ciudad y Dirección de Agencia Shalom Cercana{requireForCheckout ? ' *' : ''}
              </label>
              <input
                type="text"
                required={requireForCheckout}
                value={values.shalomAgencyAddress}
                onChange={(e) => updateField('shalomAgencyAddress', e.target.value)}
                placeholder="Ej. Arequipa · Agencia Shalom Av. Parra 380"
                className="w-full px-3.5 py-3 border border-[#cccccc] text-xs focus:outline-none focus:border-[#C9A45C] rounded-xl"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
