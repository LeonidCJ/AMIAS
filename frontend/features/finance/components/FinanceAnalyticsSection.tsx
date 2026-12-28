'use client';

import React from 'react';
import { BarChart3, Calendar, Layers, Palette, Shirt } from 'lucide-react';
import { FinanceDashboardData } from '../../../lib/api/finance.api';
import { ADMIN_FINANCE_EXPENSES_ENABLED } from '../../../lib/config/admin-features';
import { formatCurrencyPEN } from '../../../lib/utils/format-currency';

interface FinanceAnalyticsSectionProps {
  data: FinanceDashboardData;
}

export const FinanceAnalyticsSection: React.FC<FinanceAnalyticsSectionProps> = ({ data }) => {
  const series = data.dailySeries.slice(-14);
  const maxDayValue = Math.max(
    1,
    ...series.map((d) => (ADMIN_FINANCE_EXPENSES_ENABLED ? Math.max(d.income, d.expenses) : d.income)),
  );

  return (
    <div className="space-y-5">
      {/* Row 1: Daily Chart + Channel Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 bg-white border border-[#e8e8e8] rounded-3xl p-4 sm:p-6 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#f0f0f0] pb-3">
            <div>
              <span className="text-[10px] font-mono uppercase tracking-[0.16em] text-[#9A7634] font-bold block">
                {ADMIN_FINANCE_EXPENSES_ENABLED ? 'Flujo de Caja Diario' : 'Evolución Diaria'}
              </span>
              <h3 className="text-base sm:text-lg font-bold tracking-tight text-[#121212] flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-[#9A7634]" />
                {ADMIN_FINANCE_EXPENSES_ENABLED ? 'Ingresos vs. Egresos' : 'Ventas Diarias'}{' '}
                {series.length > 0 ? `(últimos ${series.length} días)` : ''}
              </h3>
            </div>
            <div className="flex items-center gap-3 text-[11px] font-semibold">
              <span className="inline-flex items-center gap-1.5 text-[#121212]">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#121212] inline-block" />
                {ADMIN_FINANCE_EXPENSES_ENABLED ? 'Ingresos' : 'Ventas'}
              </span>
              {ADMIN_FINANCE_EXPENSES_ENABLED && (
                <span className="inline-flex items-center gap-1.5 text-neutral-500">
                  <span className="w-2.5 h-2.5 rounded-sm bg-[#C9A45C] inline-block" />
                  Egresos
                </span>
              )}
            </div>
          </div>

          {series.length === 0 ? (
            <p className="py-12 text-center text-xs text-neutral-400">
              No hay ventas registradas en el periodo seleccionado.
            </p>
          ) : (
            <div className="overflow-x-auto pb-1">
              <div className="min-w-[460px] h-48 flex items-end gap-2 pt-6 px-1">
                {series.map((point) => {
                  const incHeight = Math.max(
                    point.income > 0 ? 6 : 0,
                    Math.round((point.income / maxDayValue) * 100),
                  );
                  const expHeight = Math.max(
                    point.expenses > 0 ? 6 : 0,
                    Math.round((point.expenses / maxDayValue) * 100),
                  );
                  return (
                    <div
                      key={point.date}
                      className="flex-1 flex flex-col items-center gap-1.5 group min-w-[26px]"
                      title={
                        ADMIN_FINANCE_EXPENSES_ENABLED
                          ? `${point.date} · Ingresos: ${formatCurrencyPEN(point.income)} | Egresos: ${formatCurrencyPEN(point.expenses)} | Neto: ${formatCurrencyPEN(point.net)}`
                          : `${point.date} · Ventas: ${formatCurrencyPEN(point.income)}`
                      }
                    >
                      <div className="w-full h-36 flex items-end justify-center gap-1 border-b border-[#efefef] pb-1">
                        <div
                          className={`${ADMIN_FINANCE_EXPENSES_ENABLED ? 'w-2.5 sm:w-3' : 'w-4 sm:w-5'} rounded-t-md bg-[#121212] group-hover:bg-neutral-700 transition-all`}
                          style={{ height: `${incHeight}%` }}
                        />
                        {ADMIN_FINANCE_EXPENSES_ENABLED && (
                          <div
                            className="w-2.5 sm:w-3 rounded-t-md bg-[#C9A45C] group-hover:bg-[#9A7634] transition-all"
                            style={{ height: `${expHeight}%` }}
                          />
                        )}
                      </div>
                      <span className="text-[10px] font-mono text-neutral-500 whitespace-nowrap">
                        {point.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Channel Split + Expense Categories */}
        <div className="lg:col-span-4 space-y-5">
          <div className="bg-white border border-[#e8e8e8] rounded-3xl p-5 shadow-xs space-y-4">
            <div>
              <span className="text-[10px] font-mono uppercase tracking-[0.16em] text-[#9A7634] font-bold block">
                Mix de Ventas Web
              </span>
              <h3 className="text-base font-bold text-[#121212] flex items-center gap-2 mt-0.5">
                <Palette className="w-4 h-4 text-[#9A7634]" />
                Catálogo vs. DTF a Medida
              </h3>
            </div>

            <div className="h-3 w-full rounded-full overflow-hidden bg-neutral-100 flex">
              <div
                className="bg-[#121212] h-full transition-all"
                style={{ width: `${data.channelSplit.catalog.percentage}%` }}
              />
              <div
                className="bg-[#C9A45C] h-full transition-all"
                style={{ width: `${data.channelSplit.customDtf.percentage}%` }}
              />
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-2xl bg-[#fafafa] border border-[#efefef]">
                <span className="text-[10px] uppercase tracking-wider font-bold text-neutral-500 block">
                  Catálogo ({data.channelSplit.catalog.percentage}%)
                </span>
                <p className="text-sm font-mono font-extrabold text-[#121212] mt-1">
                  {formatCurrencyPEN(data.channelSplit.catalog.revenue)}
                </p>
                <span className="text-[11px] text-neutral-500">
                  {data.channelSplit.catalog.units} und.
                </span>
              </div>

              <div className="p-3 rounded-2xl bg-[#fafafa] border border-[#efefef]">
                <span className="text-[10px] uppercase tracking-wider font-bold text-[#9A7634] block">
                  DTF Custom ({data.channelSplit.customDtf.percentage}%)
                </span>
                <p className="text-sm font-mono font-extrabold text-[#121212] mt-1">
                  {formatCurrencyPEN(data.channelSplit.customDtf.revenue)}
                </p>
                <span className="text-[11px] text-neutral-500">
                  {data.channelSplit.customDtf.units} und.
                </span>
              </div>
            </div>
          </div>

          <div className="bg-white border border-[#e8e8e8] rounded-3xl p-5 shadow-xs space-y-3">
            <span className="text-[10px] font-mono uppercase tracking-[0.16em] text-[#9A7634] font-bold block">
              Distribución de Tallas Vendidas
            </span>
            {data.sizeDistribution.length === 0 ? (
              <p className="text-xs text-neutral-400 py-2">Sin prendas vendidas en este periodo.</p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-2">
                {data.sizeDistribution.map((sz) => (
                  <div
                    key={sz.sizeLabel}
                    className="px-3 py-2 rounded-xl border border-[#efefef] bg-[#fafafa] flex items-center justify-between"
                  >
                    <span className="font-mono font-extrabold text-xs text-[#121212]">
                      Talla {sz.sizeLabel}
                    </span>
                    <span className="text-[11px] font-mono text-neutral-600">
                      <strong className="text-[#121212]">{sz.units}</strong> ({sz.percentage}%)
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Row 2: Sales by Event + Top Products (+ optional Expense Categories) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div
          className={`${
            ADMIN_FINANCE_EXPENSES_ENABLED ? 'lg:col-span-5' : 'lg:col-span-6'
          } bg-white border border-[#e8e8e8] rounded-3xl p-5 shadow-xs space-y-3`}
        >
          <div className="border-b border-[#f0f0f0] pb-2.5">
            <span className="text-[10px] font-mono uppercase tracking-[0.16em] text-[#9A7634] font-bold block">
              Rendimiento Comercial Real
            </span>
            <h3 className="text-base font-bold text-[#121212] flex items-center gap-2 mt-0.5">
              <Calendar className="w-4 h-4 text-[#9A7634]" />
              Ventas por Concierto / Evento
            </h3>
          </div>

          {data.eventBreakdown.length === 0 ? (
            <p className="text-xs text-neutral-400 py-6 text-center">
              Aún no hay ventas pagadas asociadas a eventos en este periodo.
            </p>
          ) : (
            <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
              {data.eventBreakdown.map((evt, idx) => (
                <div
                  key={evt.eventId || `gen-${idx}`}
                  className="p-3 rounded-2xl border border-[#efefef] bg-[#fafafa] flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#121212] truncate">{evt.eventName}</p>
                    <p className="text-[11px] text-neutral-500">
                      {evt.units} prendas · {evt.ordersCount}{' '}
                      {evt.ordersCount === 1 ? 'pedido' : 'pedidos'}
                    </p>
                  </div>
                  <span className="font-mono font-extrabold text-xs text-[#121212] whitespace-nowrap">
                    {formatCurrencyPEN(evt.revenue)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div
          className={`${
            ADMIN_FINANCE_EXPENSES_ENABLED ? 'lg:col-span-4' : 'lg:col-span-6'
          } bg-white border border-[#e8e8e8] rounded-3xl p-5 shadow-xs space-y-3`}
        >
          <div className="border-b border-[#f0f0f0] pb-2.5">
            <span className="text-[10px] font-mono uppercase tracking-[0.16em] text-[#9A7634] font-bold block">
              Ranking de Ventas
            </span>
            <h3 className="text-base font-bold text-[#121212] flex items-center gap-2 mt-0.5">
              <Shirt className="w-4 h-4 text-[#9A7634]" />
              Prendas Más Vendidas
            </h3>
          </div>

          {data.topProducts.length === 0 ? (
            <p className="text-xs text-neutral-400 py-6 text-center">
              Sin ventas confirmadas en este rango.
            </p>
          ) : (
            <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
              {data.topProducts.map((prod) => (
                <div
                  key={`${prod.productId}-${prod.isCustomDtf ? 'dtf' : 'cat'}`}
                  className="p-3 rounded-2xl border border-[#efefef] bg-[#fafafa] flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#121212] truncate">
                      {prod.productName}
                    </p>
                    <p className="text-[11px] text-neutral-500 truncate">
                      {prod.cutName} {prod.isCustomDtf ? '· DTF Custom' : ''}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-xs font-mono font-extrabold text-[#121212] block">
                      {prod.units} und.
                    </span>
                    <span className="text-[11px] font-mono text-neutral-500">
                      {formatCurrencyPEN(prod.revenue)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {ADMIN_FINANCE_EXPENSES_ENABLED && (
          <div className="lg:col-span-3 bg-white border border-[#e8e8e8] rounded-3xl p-5 shadow-xs space-y-3">
            <div className="border-b border-[#f0f0f0] pb-2.5">
              <span className="text-[10px] font-mono uppercase tracking-[0.16em] text-[#9A7634] font-bold block">
                Estructura de Costos
              </span>
              <h3 className="text-base font-bold text-[#121212] flex items-center gap-2 mt-0.5">
                <Layers className="w-4 h-4 text-[#9A7634]" />
                Egresos por Rubro
              </h3>
            </div>

            {data.expenseByCategory.length === 0 ? (
              <p className="text-xs text-neutral-400 py-6 text-center">
                No se registraron egresos ni compras con costo en este rango.
              </p>
            ) : (
              <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
                {data.expenseByCategory.map((cat) => (
                  <div key={cat.category} className="space-y-1">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-neutral-700 truncate">{cat.label}</span>
                      <span className="font-mono font-bold text-[#121212] whitespace-nowrap">
                        {formatCurrencyPEN(cat.amount)}
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-neutral-100 overflow-hidden">
                      <div
                        className="h-full bg-[#C9A45C] rounded-full"
                        style={{ width: `${Math.max(4, cat.percentage)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
