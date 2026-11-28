'use client';

import React from 'react';
import { AlertTriangle, CheckCircle2, Clock } from 'lucide-react';
import { StockSkuItem } from '../../../components/admin/InventoryMonitorTab';

export interface InventoryStockTableProps {
  stocks: StockSkuItem[];
  loading: boolean;
}

export const InventoryStockTable: React.FC<InventoryStockTableProps> = ({
  stocks,
  loading,
}) => {
  return (
    <div className="border border-[#e8e8e8] rounded-2xl overflow-hidden shadow-xs bg-white">
      <div className="max-h-[500px] overflow-y-auto overflow-x-auto">
        <table className="w-full text-left text-xs font-sans border-collapse">
          <thead className="bg-[#121212] text-white text-[10px] uppercase tracking-wider font-bold sticky top-0 z-10">
            <tr>
              <th className="py-3.5 px-4">SKU / Silueta</th>
              <th className="py-3.5 px-4">Color Reactivo</th>
              <th className="py-3.5 px-4 text-center">Talla</th>
              <th className="py-3.5 px-4 text-right">Stock Físico</th>
              <th className="py-3.5 px-4 text-center">Estado del Inventario</th>
              <th className="py-3.5 px-4 text-right">Última Actualización</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#f0f0f0] text-neutral-800 bg-white">
            {loading ? (
              <tr>
                <td colSpan={6} className="p-10 text-center text-xs uppercase tracking-widest text-neutral-400 font-semibold">
                  Sincronizando existencias por SKU en tiempo real...
                </td>
              </tr>
            ) : stocks.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-10 text-center text-xs text-neutral-400">
                  No se encontraron registros de stock para los filtros seleccionados.
                </td>
              </tr>
            ) : (
              stocks.map((item) => (
                <tr
                  key={item.id}
                  className={`transition align-middle ${
                    item.isCritical ? 'bg-red-50/30 hover:bg-red-50/60' : 'hover:bg-neutral-50'
                  }`}
                >
                  <td className="py-3.5 px-4">
                    <span className="font-mono font-extrabold text-xs text-[#121212] block">
                      {item.sku}
                    </span>
                    <span className="text-[11px] text-neutral-500 block">
                      {item.cutName} • <strong className="font-mono">{item.grammageGsm}g GSM</strong>
                    </span>
                  </td>

                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-2.5">
                      <span
                        className="w-5 h-5 rounded-full border border-neutral-300 shadow-xs shrink-0"
                        style={{ backgroundColor: item.colorHex }}
                      />
                      <div>
                        <strong className="text-xs font-bold text-[#121212] block">
                          {item.colorName}
                        </strong>
                        <span className="text-[10px] font-mono text-neutral-400 uppercase block">
                          {item.colorHex}
                        </span>
                      </div>
                    </div>
                  </td>

                  <td className="py-3.5 px-4 text-center">
                    <span className="inline-block bg-[#121212] text-white text-xs font-mono font-bold px-2.5 py-0.5 rounded-md">
                      {item.sizeLabel}
                    </span>
                    <span className="text-[10px] font-mono text-neutral-400 block mt-0.5">
                      {item.chestCm}×{item.lengthCm} cm
                    </span>
                  </td>

                  <td className="py-3.5 px-4 text-right font-mono">
                    <strong
                      className={`text-base font-extrabold ${
                        item.isCritical
                          ? 'text-red-700'
                          : item.statusLabel === 'REGULAR'
                          ? 'text-amber-700'
                          : 'text-emerald-700'
                      }`}
                    >
                      {item.quantity} und
                    </strong>
                  </td>

                  <td className="py-3.5 px-4 text-center">
                    <div className="inline-flex justify-center">
                      {item.statusLabel === 'CRÍTICO' ? (
                        <span className="bg-red-50 text-red-700 border border-red-300 font-bold px-2.5 py-1 rounded text-xs inline-flex items-center gap-1.5 animate-pulse">
                          <AlertTriangle className="w-3.5 h-3.5 text-red-600" />
                          <span>CRÍTICO: {item.quantity} und</span>
                        </span>
                      ) : item.statusLabel === 'REGULAR' ? (
                        <span className="bg-amber-50 text-amber-800 border border-amber-300 font-bold px-2.5 py-1 rounded text-xs inline-flex items-center gap-1.5">
                          <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                          <span>REGULAR: {item.quantity} und</span>
                        </span>
                      ) : (
                        <span className="bg-emerald-50 text-emerald-800 border border-emerald-300 font-bold px-2.5 py-1 rounded text-xs inline-flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          <span>ÓPTIMO: {item.quantity} und</span>
                        </span>
                      )}
                    </div>
                  </td>

                  <td className="py-3.5 px-4 text-right font-mono text-[11px] text-neutral-500">
                    <span className="inline-flex items-center justify-end gap-1">
                      <Clock className="w-3 h-3 text-neutral-400" />
                      <span>{new Date(item.updatedAt).toLocaleString('es-PE')}</span>
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <div className="px-4 py-2.5 border-t border-[#e8e8e8] bg-[#fafafa] flex items-center justify-between text-[11px] font-mono text-neutral-500">
        <span>Mostrando {stocks.length} SKU{stocks.length === 1 ? '' : 's'}</span>
        <span>Desliza dentro de la tabla para ver más</span>
      </div>
    </div>
  );
};
