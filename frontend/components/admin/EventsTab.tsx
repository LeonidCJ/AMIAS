import React from 'react';
import { Plus, Trash2, MapPin, Calendar, Users, Edit3, Sparkles } from 'lucide-react';

export interface ConcertEventItem {
  id: string;
  name: string;
  eventType?: 'CONCERT' | 'SPECIAL_EVENT';
  venue?: string | null;
  capacity?: number | null;
  rate: number;
  eventDate?: string | null;
}

export interface EventsTabProps {
  events: ConcertEventItem[];
  onOpenCreateModal: () => void;
  onSelectEditEvent?: (event: ConcertEventItem) => void;
  onSelectDeleteEvent: (event: ConcertEventItem) => void;
}

export const EventsTab: React.FC<EventsTabProps> = ({
  events,
  onOpenCreateModal,
  onSelectEditEvent,
  onSelectDeleteEvent,
}) => {
  return (
    <div className="space-y-6 font-sans">
      <div className="border border-[#e8e8e8] p-4 sm:p-6 lg:p-8 bg-white rounded-3xl space-y-6 shadow-sm min-h-[600px]">
        <div className="flex flex-col items-center text-center sm:flex-row sm:items-center sm:text-left justify-between border-b border-[#f0f0f0] pb-4 gap-4">
          <div className="space-y-0.5">
            <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#9A7634] block">
              Calendario y Temporadas
            </span>
            <h2 className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-[#121212]">
              Conciertos y Eventos Especiales
            </h2>
            <p className="text-[13px] text-[#666666]">
              Administra giras musicales con recinto y campañas especiales (Navidad, Halloween, San Valentín).
            </p>
          </div>

          <button
            onClick={onOpenCreateModal}
            className="btn-dawn-primary w-full sm:w-auto justify-center px-5 py-2.5 text-xs font-bold uppercase tracking-wider inline-flex items-center gap-1.5 cursor-pointer active:scale-95 transition shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Registrar Evento</span>
          </button>
        </div>

        <div className="max-h-[560px] overflow-y-auto -mr-2 pr-2 py-1">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {events.length === 0 ? (
              <p className="col-span-full py-8 text-center text-xs text-neutral-400">
                No hay conciertos ni eventos especiales registrados en el sistema.
              </p>
            ) : (
              events.map((event) => {
                const isSpecial = event.eventType === 'SPECIAL_EVENT';
                const parsedDate = event.eventDate ? new Date(event.eventDate) : null;
                const isPastShow = !isSpecial && parsedDate ? parsedDate.getTime() < Date.now() : false;

                return (
                  <div
                    key={event.id}
                    className="p-5 border border-[#e8e8e8] bg-[#fafafa] rounded-2xl space-y-3 hover:border-neutral-900 transition flex flex-col justify-between shadow-xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="space-y-1 min-w-0">
                        <strong className="text-sm font-bold text-[#121212] block truncate" title={event.name}>
                          {event.name}
                        </strong>
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-mono font-bold uppercase rounded-full border ${
                            isSpecial
                              ? 'bg-[#121212] text-[#E6C987] border-[#C9A45C]/50'
                              : isPastShow
                              ? 'bg-neutral-200 text-neutral-700 border-neutral-300'
                              : 'bg-emerald-100 text-emerald-800 border-emerald-300'
                          }`}
                        >
                          {isSpecial && <Sparkles className="w-2.5 h-2.5" />}
                          {isSpecial ? 'Evento Especial' : isPastShow ? 'Show realizado' : 'Concierto Activo'}
                        </span>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        {onSelectEditEvent && (
                          <button
                            onClick={() => onSelectEditEvent(event)}
                            title="Editar Evento"
                            className="p-1.5 text-neutral-500 hover:text-black hover:bg-neutral-200/70 rounded-lg transition cursor-pointer"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                        )}
                        <button
                          onClick={() => onSelectDeleteEvent(event)}
                          title="Quitar Evento"
                          className="p-1.5 text-neutral-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {isSpecial ? (
                      <p className="text-xs text-neutral-600 leading-relaxed pt-1">
                        Colección de temporada visible en el catálogo bajo{' '}
                        <strong className="text-[#121212]">Eventos especiales</strong> (sin recinto ni aforo).
                      </p>
                    ) : (
                      <div className="text-xs font-mono text-neutral-600 space-y-1.5 pt-1">
                        <p className="flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
                          <span className="truncate">
                            Recinto: <strong className="text-neutral-900">{event.venue || 'Por confirmar'}</strong>
                          </span>
                        </p>
                        <p className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
                          <span>
                            Fecha Show:{' '}
                            <strong className="text-neutral-900">
                              {parsedDate ? parsedDate.toLocaleDateString('es-PE') : 'Por confirmar'}
                            </strong>
                          </span>
                        </p>
                        <p className="flex items-center gap-1.5">
                          <Users className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
                          <span>
                            Aforo:{' '}
                            <strong className="text-neutral-900">
                              {Number(event.capacity || 0).toLocaleString()} personas
                            </strong>
                          </span>
                        </p>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
