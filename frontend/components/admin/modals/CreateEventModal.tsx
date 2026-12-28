import React, { useState } from 'react';
import { X } from 'lucide-react';
import { catalogApi, ConcertEventType } from '../../../lib/api';
import { ConcertEventItem } from '../EventsTab';

const PRESET_VENUES: { label: string; value: string; capacity: number }[] = [
  { label: 'Estadio Nacional (~45k)', value: 'Estadio Nacional', capacity: 45000 },
  { label: 'Estadio San Marcos (~35k)', value: 'Estadio San Marcos', capacity: 35000 },
  { label: 'Estadio Monumental (~50k)', value: 'Estadio Monumental', capacity: 50000 },
  { label: 'Costa 21 (~15k)', value: 'Costa 21', capacity: 15000 },
  { label: 'Arena 1 (~20k)', value: 'Arena 1', capacity: 20000 },
];

const CUSTOM_VENUE_KEY = '__CUSTOM__';

export interface CreateEventModalProps {
  authToken: string;
  apiBase?: string;
  initialEvent?: ConcertEventItem | null;
  onSuccess: () => void;
  onClose: () => void;
}

export const CreateEventModal: React.FC<CreateEventModalProps> = ({
  authToken,
  initialEvent = null,
  onSuccess,
  onClose,
}) => {
  const isEditing = Boolean(initialEvent);
  const initialVenue = initialEvent?.venue || 'Estadio Nacional';
  const isPresetVenue = PRESET_VENUES.some((p) => p.value === initialVenue);

  const [eventType, setEventType] = useState<ConcertEventType>(
    initialEvent?.eventType === 'SPECIAL_EVENT' ? 'SPECIAL_EVENT' : 'CONCERT',
  );
  const [name, setName] = useState(initialEvent?.name || '');
  const [venueSelect, setVenueSelect] = useState(isPresetVenue ? initialVenue : CUSTOM_VENUE_KEY);
  const [customVenue, setCustomVenue] = useState(isPresetVenue ? '' : initialVenue);
  const [eventDate, setEventDate] = useState(
    initialEvent?.eventDate ? new Date(initialEvent.eventDate).toISOString().slice(0, 10) : '',
  );
  const [capacity, setCapacity] = useState<string>(
    initialEvent?.capacity != null ? String(initialEvent.capacity) : '',
  );
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleVenueChange = (val: string) => {
    setVenueSelect(val);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!name.trim()) return;

    const isConcert = eventType === 'CONCERT';
    const resolvedVenue = venueSelect === CUSTOM_VENUE_KEY ? customVenue.trim() : venueSelect;

    if (isConcert && (!resolvedVenue || !eventDate)) {
      setErrorMsg('Completa el recinto y la fecha del concierto.');
      return;
    }

    const parsedCapacity =
      capacity.trim() !== '' && Number(capacity) >= 1 ? Math.trunc(Number(capacity)) : null;

    const payload = isConcert
      ? {
          name: name.trim(),
          eventType: 'CONCERT' as const,
          venue: resolvedVenue,
          capacity: parsedCapacity,
          rate: initialEvent?.rate ?? 0.004,
          eventDate: new Date(eventDate).toISOString(),
        }
      : {
          name: name.trim(),
          eventType: 'SPECIAL_EVENT' as const,
          venue: null,
          capacity: null,
          eventDate: null,
          rate: initialEvent?.rate ?? 0.004,
        };

    try {
      setSaving(true);
      if (isEditing && initialEvent) {
        await catalogApi.updateConcertEvent(initialEvent.id, payload, authToken);
      } else {
        await catalogApi.createConcertEvent(payload, authToken);
      }
      onSuccess();
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || 'No se pudo guardar el evento.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-[2px] z-50 flex items-center justify-center p-4 font-sans">
      <div className="bg-white border-2 border-[#121212] rounded-3xl w-full max-w-lg p-6 sm:p-8 relative space-y-5 shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-6 right-6 text-neutral-400 hover:text-neutral-950 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="border-b border-[#e8e8e8] pb-3">
          <span className="text-[10px] font-mono uppercase tracking-widest text-neutral-400 font-bold block">
            CONTROL MAESTRO DE EVENTOS
          </span>
          <h2 className="text-xl font-bold uppercase tracking-tight text-[#121212] mt-0.5">
            {isEditing ? 'Editar Evento o Campaña' : 'Registrar Concierto o Evento Especial'}
          </h2>
        </div>

        {errorMsg && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 font-sans text-xs">
          <div className="grid grid-cols-2 gap-2 p-1 bg-neutral-100 rounded-xl border border-[#e5e5e5]">
            <button
              type="button"
              onClick={() => setEventType('CONCERT')}
              className={`py-2 px-3 rounded-lg text-[11px] font-bold uppercase tracking-wider transition cursor-pointer ${
                eventType === 'CONCERT' ? 'bg-[#121212] text-white shadow-xs' : 'text-neutral-600 hover:text-black'
              }`}
            >
              Concierto / Gira
            </button>
            <button
              type="button"
              onClick={() => setEventType('SPECIAL_EVENT')}
              className={`py-2 px-3 rounded-lg text-[11px] font-bold uppercase tracking-wider transition cursor-pointer ${
                eventType === 'SPECIAL_EVENT' ? 'bg-[#121212] text-[#E6C987] shadow-xs' : 'text-neutral-600 hover:text-black'
              }`}
            >
              Evento Especial
            </button>
          </div>

          <div className="space-y-1">
            <label className="block text-[11px] uppercase tracking-wider font-semibold text-neutral-700">
              {eventType === 'SPECIAL_EVENT'
                ? 'Nombre de la Festividad / Temporada *'
                : 'Nombre del Concierto / Gira *'}
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={
                eventType === 'SPECIAL_EVENT'
                  ? 'Ej. Navidad, Halloween, San Valentín'
                  : 'Ej. Iron Maiden - Future Past Tour 2026'
              }
              className="w-full px-3.5 py-2.5 border border-[#cccccc] rounded-xl text-xs focus:outline-none focus:border-[#121212]"
            />
          </div>

          {eventType === 'CONCERT' ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-[11px] uppercase tracking-wider font-semibold text-neutral-700">
                    Recinto / Estadio *
                  </label>
                  <select
                    value={venueSelect}
                    onChange={(e) => handleVenueChange(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-[#cccccc] rounded-xl bg-white text-xs font-semibold focus:outline-none focus:border-[#121212]"
                  >
                    {PRESET_VENUES.map((v) => (
                      <option key={v.value} value={v.value}>{v.label}</option>
                    ))}
                    <option value={CUSTOM_VENUE_KEY}>Otro recinto (especificar)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block text-[11px] uppercase tracking-wider font-semibold text-neutral-700">
                    Aforo Referencial (opcional)
                  </label>
                  <input
                    type="number"
                    min={1}
                    placeholder="Opcional"
                    value={capacity}
                    onChange={(e) => setCapacity(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-[#cccccc] rounded-xl text-xs font-mono focus:outline-none focus:border-[#121212]"
                  />
                </div>
              </div>

              {venueSelect === CUSTOM_VENUE_KEY && (
                <div className="space-y-1">
                  <label className="block text-[11px] uppercase tracking-wider font-semibold text-neutral-700">
                    Nombre del Recinto / Lugar *
                  </label>
                  <input
                    type="text"
                    required
                    value={customVenue}
                    onChange={(e) => setCustomVenue(e.target.value)}
                    placeholder="Ej. Parque de la Exposición, Teatro Canout, Barranco Arena"
                    className="w-full px-3.5 py-2.5 border border-[#cccccc] rounded-xl text-xs focus:outline-none focus:border-[#121212]"
                  />
                </div>
              )}

              <div className="space-y-1">
                <label className="block text-[11px] uppercase tracking-wider font-semibold text-neutral-700">
                  Fecha del Concierto *
                </label>
                <input
                  type="date"
                  required
                  value={eventDate}
                  onChange={(e) => setEventDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-[#cccccc] rounded-xl text-xs font-mono focus:outline-none focus:border-[#121212]"
                />
              </div>
            </>
          ) : (
            <div className="p-3.5 rounded-xl bg-[#fafafa] border border-[#e5e5e5] text-[11px] text-neutral-600 leading-relaxed">
              Las campañas o festividades de temporada no requieren estadio ni aforo. Sus prendas aparecerán automáticamente en <strong className="text-[#121212]">Eventos Especiales</strong> del catálogo.
            </div>
          )}

          <div className="pt-4 border-t border-[#f0f0f0] flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="btn-dawn-secondary px-5 py-2.5 text-xs font-bold uppercase tracking-wider cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="btn-dawn-primary px-6 py-2.5 text-xs font-bold uppercase tracking-wider cursor-pointer active:scale-95 disabled:opacity-50"
            >
              {saving ? 'Guardando...' : isEditing ? 'Guardar Cambios' : 'Publicar Evento'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
