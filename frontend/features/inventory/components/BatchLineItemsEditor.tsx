import React from 'react';
import { Plus, Trash2 } from 'lucide-react';
import {
  BatchLineFormItem,
  ColorOption,
  CutOption,
  SizeOption,
} from '../../../components/admin/modals/RegisterBatchModal';

interface BatchLineItemsEditorProps {
  items: BatchLineFormItem[];
  cuts: CutOption[];
  colors: ColorOption[];
  sizes: SizeOption[];
  duplicateIndices: Set<number>;
  onAddLine: () => void;
  onRemoveLine: (rowKey: string) => void;
  onLineChange: (
    rowKey: string,
    field: 'cutId' | 'colorId' | 'sizeId' | 'quantity' | 'unitCost',
    value: string | number | undefined,
  ) => void;
}

export const BatchLineItemsEditor: React.FC<BatchLineItemsEditorProps> = ({
  items,
  cuts,
  colors,
  sizes,
  duplicateIndices,
  onAddLine,
  onRemoveLine,
  onLineChange,
}) => {
  return (
    <div className="space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#121212]">
            Detalle de Prendas Lisas del Lote ({items.length}{' '}
            {items.length === 1 ? 'línea' : 'líneas'})
          </h3>
          <p className="text-[11px] text-neutral-500">
            Selecciona Silueta/Corte, Color Reactivo, Talla, Cantidad y Costo unitario (opcional para Finanzas).
          </p>
        </div>

        <button
          type="button"
          onClick={onAddLine}
          className="btn-dawn-secondary px-3.5 py-2 text-[11px] font-bold uppercase tracking-wider inline-flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Agregar otra prenda al lote</span>
        </button>
      </div>

      <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
        {items.map((line, index) => {
          const selectedColor = colors.find((c) => c.id === line.colorId);
          const isDuplicate = duplicateIndices.has(index);

          return (
            <div
              key={line.rowKey}
              className={`p-3.5 rounded-2xl border transition grid grid-cols-1 sm:grid-cols-12 gap-3 items-end ${
                isDuplicate
                  ? 'bg-red-50/70 border-red-400'
                  : 'bg-white border-[#e8e8e8] hover:border-neutral-400'
              }`}
            >
              <div className="sm:col-span-3 space-y-1">
                <label className="block text-[10px] uppercase tracking-wider font-bold text-neutral-500">
                  #{index + 1} • Silueta / Corte
                </label>
                <select
                  value={line.cutId}
                  onChange={(e) => onLineChange(line.rowKey, 'cutId', e.target.value)}
                  className="w-full px-3 py-2 border border-[#cccccc] rounded-xl bg-white text-xs font-semibold focus:outline-none focus:border-[#121212]"
                >
                  {cuts.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.grammageGsm}g)
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-3 space-y-1">
                <label className="text-[10px] uppercase tracking-wider font-bold text-neutral-500 flex items-center gap-1.5">
                  <span>Color Reactivo</span>
                  {selectedColor && (
                    <span
                      className="inline-block w-3 h-3 rounded-full border border-neutral-400 shrink-0"
                      style={{ backgroundColor: selectedColor.hexCode }}
                      title={selectedColor.hexCode}
                    />
                  )}
                </label>
                <select
                  value={line.colorId}
                  onChange={(e) => onLineChange(line.rowKey, 'colorId', e.target.value)}
                  className="w-full px-3 py-2 border border-[#cccccc] rounded-xl bg-white text-xs font-semibold focus:outline-none focus:border-[#121212]"
                >
                  {colors.map((col) => (
                    <option key={col.id} value={col.id}>
                      {col.name} ({col.hexCode})
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2 space-y-1">
                <label className="block text-[10px] uppercase tracking-wider font-bold text-neutral-500">
                  Talla
                </label>
                <select
                  value={line.sizeId}
                  onChange={(e) => onLineChange(line.rowKey, 'sizeId', e.target.value)}
                  className="w-full px-2.5 py-2 border border-[#cccccc] rounded-xl bg-white text-xs font-mono font-bold focus:outline-none focus:border-[#121212]"
                >
                  {sizes.map((sz) => (
                    <option key={sz.id} value={sz.id}>
                      {sz.label} ({sz.chestCm}×{sz.lengthCm})
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-1 space-y-1">
                <label className="block text-[10px] uppercase tracking-wider font-bold text-neutral-500">
                  Cant.
                </label>
                <input
                  type="number"
                  min={1}
                  required
                  value={line.quantity}
                  onChange={(e) =>
                    onLineChange(line.rowKey, 'quantity', parseInt(e.target.value, 10) || 0)
                  }
                  className="w-full px-2.5 py-2 border border-[#cccccc] rounded-xl bg-white text-xs font-mono font-extrabold focus:outline-none focus:border-[#121212]"
                />
              </div>

              <div className="sm:col-span-2 space-y-1">
                <label className="block text-[10px] uppercase tracking-wider font-bold text-neutral-500">
                  Costo u. (S/)
                </label>
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  placeholder="Opcional"
                  value={line.unitCost ?? ''}
                  onChange={(e) =>
                    onLineChange(
                      line.rowKey,
                      'unitCost',
                      e.target.value === '' ? undefined : parseFloat(e.target.value),
                    )
                  }
                  className="w-full px-2.5 py-2 border border-[#cccccc] rounded-xl bg-white text-xs font-mono focus:outline-none focus:border-[#121212]"
                />
              </div>

              <div className="sm:col-span-1 flex justify-end">
                <button
                  type="button"
                  onClick={() => onRemoveLine(line.rowKey)}
                  disabled={items.length <= 1}
                  title="Eliminar línea del lote"
                  className="p-2 border border-neutral-200 rounded-xl text-neutral-400 hover:text-red-600 hover:border-red-300 hover:bg-red-50 disabled:opacity-30 disabled:cursor-not-allowed transition cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
