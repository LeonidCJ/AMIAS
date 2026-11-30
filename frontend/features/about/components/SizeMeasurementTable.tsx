import React from 'react';
import { SizeRow } from '../data/size-chart.data';

interface SizeMeasurementTableProps {
  rows: SizeRow[];
  highlightedLabel: string;
  compact?: boolean;
  onSelectSize: (label: string) => void;
}

export const SizeMeasurementTable: React.FC<SizeMeasurementTableProps> = ({
  rows,
  highlightedLabel,
  compact = false,
  onSelectSize,
}) => {
  const cellPad = compact ? 'py-2.5 px-3' : 'py-3.5 px-4';

  return (
    <div className="overflow-x-auto border border-[#e8e8e8] rounded-2xl">
      <table className="w-full text-left text-xs font-sans border-collapse">
        <thead className="bg-[#121212] text-white uppercase tracking-wider text-[10px] font-mono">
          <tr>
            <th className={`${cellPad} text-left whitespace-nowrap`}>Talla</th>
            <th className={`${cellPad} text-center whitespace-nowrap`}>
              {compact ? 'Ancho' : 'Ancho (cm)'}
            </th>
            <th className={`${cellPad} text-center whitespace-nowrap`}>
              {compact ? 'Largo' : 'Largo (cm)'}
            </th>
            <th className={`${cellPad} text-right whitespace-nowrap`}>
              {compact ? 'Altura Rec.' : 'Altura Recomendada'}
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#f0f0f0] text-neutral-800">
          {rows.map((row) => {
            const isSelected = row.label === highlightedLabel;
            return (
              <tr
                key={row.label}
                onClick={() => onSelectSize(row.label)}
                className={`cursor-pointer transition ${
                  isSelected ? 'bg-amber-50/80 font-semibold' : 'hover:bg-neutral-50'
                }`}
              >
                <td className={`${cellPad} whitespace-nowrap`}>
                  <span
                    className={`${compact ? 'w-7 h-7 rounded-lg' : 'w-8 h-8 rounded-xl'} font-mono text-xs font-extrabold inline-flex items-center justify-center ${
                      isSelected ? 'bg-[#121212] text-[#E6C987] shadow-2xs' : 'bg-neutral-100 text-[#121212]'
                    }`}
                  >
                    {row.label}
                  </span>
                </td>
                <td className={`${cellPad} font-mono font-bold text-blue-700 text-center tabular-nums whitespace-nowrap`}>
                  {row.chestCm} cm
                </td>
                <td className={`${cellPad} font-mono font-bold text-[#121212] text-center tabular-nums whitespace-nowrap`}>
                  {row.lengthCm} cm
                </td>
                <td className={`${cellPad} font-mono text-[11px] font-semibold text-neutral-700 text-right whitespace-nowrap`}>
                  {row.heightGuide}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};
