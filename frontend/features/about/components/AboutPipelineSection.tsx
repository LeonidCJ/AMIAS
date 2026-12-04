import React from 'react';
import { ShieldCheck, Scissors, Printer, PackageCheck } from 'lucide-react';

export const AboutPipelineSection: React.FC = () => {
  return (
    <section id="proceso-taller" className="scroll-mt-24 space-y-6 sm:space-y-8">
      <div className="flex flex-col items-center text-center sm:flex-row sm:items-end sm:text-left justify-between border-b border-[#e8e8e8] pb-4 gap-3 sm:gap-4">
        <div>
          <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-neutral-400 font-bold block">
            TRAZABILIDAD DE PRINCIPIO A FIN
          </span>
          <h2 className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-[#121212] mt-1">
            Cómo confeccionamos tu prenda en 4 etapas
          </h2>
        </div>
        <span className="text-xs text-neutral-500 font-mono">
          Sincronizado en vivo con el rastreador de tu perfil
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="border border-[#e8e8e8] bg-white rounded-3xl p-6 space-y-4 hover:border-[#C9A45C] transition shadow-xs flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="px-2.5 py-1 rounded-lg bg-[#121212] text-[#E6C987] border border-[#C9A45C]/40 font-mono text-[10px] font-bold uppercase">
                ETAPA 01
              </span>
              <div className="w-10 h-10 rounded-2xl bg-neutral-100 flex items-center justify-center text-[#121212]">
                <ShieldCheck className="w-5 h-5" />
              </div>
            </div>
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-[#121212]">
              1. Confirmación &amp; SHA-256
            </h3>
            <p className="text-xs text-neutral-600 leading-relaxed text-justify">
              Al registrar tu orden, validamos criptográficamente el comprobante y priorizamos tu pedido en la cola según los días restantes para el concierto.
            </p>
          </div>
          <span className="text-[10px] font-mono uppercase text-emerald-700 font-bold pt-2 border-t border-[#f0f0f0] block">
            ● Verificación Instantánea
          </span>
        </div>

        <div className="border border-[#e8e8e8] bg-white rounded-3xl p-6 space-y-4 hover:border-[#C9A45C] transition shadow-xs flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="px-2.5 py-1 rounded-lg bg-[#121212] text-[#E6C987] border border-[#C9A45C]/40 font-mono text-[10px] font-bold uppercase">
                ETAPA 02
              </span>
              <div className="w-10 h-10 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-700">
                <Scissors className="w-5 h-5" />
              </div>
            </div>
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-[#121212]">
              2. Mesa de Corte &amp; Reserva
            </h3>
            <p className="text-xs text-neutral-600 leading-relaxed text-justify">
              El sistema descuenta atómicamente tu polo base en almacén y emite la Ficha Técnica A4 con el molde exacto (Oversize Boxy o Regular Fit).
            </p>
          </div>
          <span className="text-[10px] font-mono uppercase text-blue-700 font-bold pt-2 border-t border-[#f0f0f0] block">
            ● Bloqueo de Modificación Activo
          </span>
        </div>

        <div className="border border-[#e8e8e8] bg-white rounded-3xl p-6 space-y-4 hover:border-[#C9A45C] transition shadow-xs flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="px-2.5 py-1 rounded-lg bg-[#121212] text-[#E6C987] border border-[#C9A45C]/40 font-mono text-[10px] font-bold uppercase">
                ETAPA 03
              </span>
              <div className="w-10 h-10 rounded-2xl bg-purple-50 flex items-center justify-center text-purple-700">
                <Printer className="w-5 h-5" />
              </div>
            </div>
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-[#121212]">
              3. Estampado DTF 300 DPI
            </h3>
            <p className="text-xs text-neutral-600 leading-relaxed text-justify">
              Transferencia térmica del arte a 165°C con cama blanca de alta densidad y poliamida elástica que acompaña el estiramiento natural del algodón.
            </p>
          </div>
          <span className="text-[10px] font-mono uppercase text-purple-700 font-bold pt-2 border-t border-[#f0f0f0] block">
            ● Curado Termofijado Industrial
          </span>
        </div>

        <div className="border border-[#e8e8e8] bg-white rounded-3xl p-6 space-y-4 hover:border-[#C9A45C] transition shadow-xs flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="px-2.5 py-1 rounded-lg bg-[#121212] text-[#E6C987] border border-[#C9A45C]/40 font-mono text-[10px] font-bold uppercase">
                ETAPA 04
              </span>
              <div className="w-10 h-10 rounded-2xl bg-emerald-50 flex items-center justify-center text-emerald-700">
                <PackageCheck className="w-5 h-5" />
              </div>
            </div>
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-[#121212]">
              4. Control &amp; Entrega Pre-Show
            </h3>
            <p className="text-xs text-neutral-600 leading-relaxed text-justify">
              Inspección de costuras, segundo sellado en prensa plana y empaque final listo para que vistas la prenda en el estadio el día del concierto.
            </p>
          </div>
          <span className="text-[10px] font-mono uppercase text-emerald-700 font-bold pt-2 border-t border-[#f0f0f0] block">
            ● Garantía de Tiempo AMIAS
          </span>
        </div>
      </div>
    </section>
  );
};
