'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  Clock,
  Download,
  Package,
  Plus,
  Receipt,
  RefreshCw,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import {
  CreateFinanceEntryPayload,
  financeApi,
  FinanceDashboardData,
  FinancePeriodKey,
} from '../../../lib/api/finance.api';
import { formatCurrencyPEN } from '../../../lib/utils/format-currency';
import { getErrorMessage } from '../../../lib/utils/error-message';
import { FinanceAnalyticsSection } from './FinanceAnalyticsSection';
import { FinanceLedgerSection } from './FinanceLedgerSection';

const PERIOD_OPTIONS: { key: FinancePeriodKey; label: string }[] = [
  { key: 'today', label: 'Hoy' },
  { key: 'current_month', label: 'Este mes' },
  { key: 'previous_month', label: 'Mes anterior' },
  { key: 'last_30_days', label: 'Últimos 30 días' },
  { key: 'all', label: 'Todo' },
  { key: 'custom', label: 'Personalizado' },
];

interface FinanceDashboardTabProps {
  authToken: string;
  refreshSignal?: number;
  onFeedback?: (msg: { type: 'success' | 'error'; text: string }) => void;
}

export const FinanceDashboardTab: React.FC<FinanceDashboardTabProps> = ({
  authToken,
  refreshSignal = 0,
  onFeedback,
}) => {
  const [period, setPeriod] = useState<FinancePeriodKey>('current_month');
  const [customFrom, setCustomFrom] = useState('');
  const [customTo, setCustomTo] = useState('');
  const [data, setData] = useState<FinanceDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [exporting, setExporting] = useState(false);

  const resolveToken = useCallback(
    () =>
      authToken ||
      (typeof window !== 'undefined' ? localStorage.getItem('access_token') || '' : ''),
    [authToken],
  );

  const loadSummary = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const token = resolveToken();
      const result = await financeApi.getSummary(
        {
          period,
          from: period === 'custom' ? customFrom || undefined : undefined,
          to: period === 'custom' ? customTo || undefined : undefined,
        },
        token,
      );
      setData(result);
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'No se pudo cargar el panel financiero.'));
    } finally {
      setLoading(false);
    }
  }, [period, customFrom, customTo, resolveToken]);

  useEffect(() => {
    loadSummary();
  }, [loadSummary, refreshSignal]);

  const handleCreateEntry = async (payload: CreateFinanceEntryPayload) => {
    const token = resolveToken();
    const res = await financeApi.createEntry(payload, token);
    onFeedback?.({
      type: 'success',
      text: res.message || 'Movimiento registrado correctamente.',
    });
    await loadSummary();
  };

  const handleDeleteEntry = async (id: string) => {
    const token = resolveToken();
    const res = await financeApi.deleteEntry(id, token);
    onFeedback?.({
      type: 'success',
      text: res.message || 'Movimiento eliminado correctamente.',
    });
    await loadSummary();
  };

  const handleExportCsv = async () => {
    try {
      setExporting(true);
      const token = resolveToken();
      await financeApi.downloadCsv(
        {
          period,
          from: period === 'custom' ? customFrom || undefined : undefined,
          to: period === 'custom' ? customTo || undefined : undefined,
        },
        token,
      );
      onFeedback?.({
        type: 'success',
        text: 'Reporte financiero CSV descargado correctamente.',
      });
    } catch (err: unknown) {
      onFeedback?.({
        type: 'error',
        text: getErrorMessage(err, 'No se pudo exportar el CSV financiero.'),
      });
    } finally {
      setExporting(false);
    }
  };

  return (
    <section className="space-y-6 font-sans">
      {/* Header + Period Filters + Actions */}
      <div className="bg-white border border-[#e8e8e8] rounded-3xl p-5 sm:p-6 shadow-xs space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#f0f0f0] pb-4">
          <div className="space-y-0.5">
            <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#9A7634] block">
              Control Financiero · Solo Administrador
            </span>
            <h2 className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-[#121212] flex items-center gap-2">
              <Wallet className="w-5 h-5 text-[#9A7634]" />
              Finanzas y Monitoreo de Ventas
            </h2>
            <p className="text-[13px] text-[#666666]">
              Ingresos confirmados de la tienda, compras de lotes de inventario, gastos del taller y balance neto.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={loadSummary}
              className="w-9 h-9 rounded-full border border-[#e5e5e5] hover:border-[#121212] bg-white text-neutral-600 hover:text-[#121212] inline-flex items-center justify-center transition cursor-pointer"
              title="Recargar finanzas"
              aria-label="Recargar finanzas"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>

            <button
              type="button"
              onClick={handleExportCsv}
              disabled={exporting}
              className="btn-dawn-secondary px-4 py-2.5 text-xs font-bold uppercase tracking-wider inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{exporting ? 'Exportando...' : 'Exportar CSV'}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowCreateForm((prev) => !prev)}
              className="px-4 py-2.5 rounded-full bg-[#121212] hover:bg-neutral-800 text-white text-xs font-bold uppercase tracking-wider inline-flex items-center gap-1.5 cursor-pointer transition"
            >
              <Plus className="w-3.5 h-3.5 text-[#E6C987]" />
              <span>Registrar Gasto / Venta</span>
            </button>
          </div>
        </div>

        {/* Period bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="inline-flex flex-wrap items-center gap-1.5 p-1 bg-[#fafafa] border border-[#e8e8e8] rounded-xl text-[11px] font-bold uppercase tracking-wider">
            {PERIOD_OPTIONS.map((opt) => {
              const active = period === opt.key;
              return (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => setPeriod(opt.key)}
                  className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
                    active
                      ? 'bg-[#121212] text-white'
                      : 'text-neutral-600 hover:text-black hover:bg-white'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          {period === 'custom' && (
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <label className="text-[11px] font-semibold text-neutral-500">Desde</label>
              <input
                type="date"
                value={customFrom}
                onChange={(e) => setCustomFrom(e.target.value)}
                className="px-3 py-1.5 border border-[#d4d4d4] rounded-xl font-mono text-xs bg-white"
              />
              <label className="text-[11px] font-semibold text-neutral-500">Hasta</label>
              <input
                type="date"
                value={customTo}
                onChange={(e) => setCustomTo(e.target.value)}
                className="px-3 py-1.5 border border-[#d4d4d4] rounded-xl font-mono text-xs bg-white"
              />
            </div>
          )}
        </div>

        {error && (
          <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
            {error}
          </div>
        )}

        {/* KPI Cards */}
        {data && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
            <div className="p-4 rounded-2xl bg-[#121212] text-white space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono uppercase tracking-wider text-[#E6C987] font-bold">
                  Ingresos Cobrados
                </span>
                <TrendingUp className="w-4 h-4 text-[#E6C987]" />
              </div>
              <p className="text-xl font-mono font-extrabold tracking-tight">
                {formatCurrencyPEN(data.kpis.totalIncome)}
              </p>
              <p className="text-[11px] text-neutral-300">
                Web: {formatCurrencyPEN(data.kpis.confirmedRevenue)} ({data.kpis.confirmedOrdersCount} ped.)
                {data.kpis.manualIncomeTotal > 0
                  ? ` + Manual: ${formatCurrencyPEN(data.kpis.manualIncomeTotal)}`
                  : ''}
              </p>
              <p className="text-[10px] text-neutral-400">
                Prendas {formatCurrencyPEN(data.kpis.productRevenue)} · Envíos{' '}
                {formatCurrencyPEN(data.kpis.shippingRevenue)}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-[#fafafa] border border-[#e8e8e8] space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono uppercase tracking-wider text-amber-700 font-bold">
                  Por Cobrar
                </span>
                <Clock className="w-4 h-4 text-amber-600" />
              </div>
              <p className="text-xl font-mono font-extrabold text-[#121212]">
                {formatCurrencyPEN(data.kpis.pendingPaymentAmount)}
              </p>
              <p className="text-[11px] text-neutral-500">
                {data.kpis.pendingPaymentCount}{' '}
                {data.kpis.pendingPaymentCount === 1 ? 'pedido pendiente' : 'pedidos pendientes'}
              </p>
              <p className="text-[10px] text-neutral-400">
                Ticket prom.: {formatCurrencyPEN(data.kpis.averageTicket)}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-[#fafafa] border border-[#e8e8e8] space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-600 font-bold">
                  Compras de Lotes
                </span>
                <Package className="w-4 h-4 text-neutral-500" />
              </div>
              <p className="text-xl font-mono font-extrabold text-[#121212]">
                {formatCurrencyPEN(data.kpis.batchPurchasesTotal)}
              </p>
              <p className="text-[11px] text-neutral-500">
                {data.kpis.batchPurchasesCount} lotes · {data.kpis.batchPurchasesUnits} und.
              </p>
              <p className="text-[10px] text-neutral-400">Calculado desde costo unitario de lotes</p>
            </div>

            <div className="p-4 rounded-2xl bg-[#fafafa] border border-[#e8e8e8] space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-600 font-bold">
                  Gastos Taller
                </span>
                <Receipt className="w-4 h-4 text-neutral-500" />
              </div>
              <p className="text-xl font-mono font-extrabold text-[#121212]">
                {formatCurrencyPEN(data.kpis.manualExpensesTotal)}
              </p>
              <p className="text-[11px] text-neutral-500">
                {data.kpis.manualExpensesCount}{' '}
                {data.kpis.manualExpensesCount === 1 ? 'registro' : 'registros'} manuales
              </p>
              <p className="text-[10px] text-neutral-400">
                Egreso total: {formatCurrencyPEN(data.kpis.totalExpenses)}
              </p>
            </div>

            <div
              className={`p-4 rounded-2xl border space-y-1.5 ${
                data.kpis.netBalance >= 0
                  ? 'bg-emerald-50/70 border-emerald-200'
                  : 'bg-red-50/70 border-red-200'
              }`}
            >
              <div className="flex items-center justify-between">
                <span
                  className={`text-[10px] font-mono uppercase tracking-wider font-bold ${
                    data.kpis.netBalance >= 0 ? 'text-emerald-800' : 'text-red-700'
                  }`}
                >
                  Balance Neto
                </span>
                <Wallet
                  className={`w-4 h-4 ${
                    data.kpis.netBalance >= 0 ? 'text-emerald-700' : 'text-red-600'
                  }`}
                />
              </div>
              <p
                className={`text-xl font-mono font-extrabold ${
                  data.kpis.netBalance >= 0 ? 'text-emerald-900' : 'text-red-800'
                }`}
              >
                {formatCurrencyPEN(data.kpis.netBalance)}
              </p>
              <p className="text-[11px] text-neutral-600">Ingresos cobrados − egresos</p>
              <p className="text-[10px] text-neutral-500">
                Cancelados: {data.kpis.cancelledCount} ({formatCurrencyPEN(data.kpis.cancelledAmount)})
              </p>
            </div>
          </div>
        )}
      </div>

      {loading && !data ? (
        <div className="bg-white border border-[#e8e8e8] rounded-3xl p-12 text-center text-xs font-semibold uppercase tracking-widest text-neutral-400">
          Calculando métricas financieras...
        </div>
      ) : (
        data && (
          <>
            <FinanceAnalyticsSection data={data} />
            <FinanceLedgerSection
              data={data}
              showCreateForm={showCreateForm}
              onToggleCreateForm={setShowCreateForm}
              onCreateEntry={handleCreateEntry}
              onDeleteEntry={handleDeleteEntry}
            />
          </>
        )
      )}
    </section>
  );
};
