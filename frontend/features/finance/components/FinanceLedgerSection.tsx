'use client';

import React, { useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Package,
  Plus,
  Receipt,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import {
  CreateFinanceEntryPayload,
  FinanceCategory,
  FinanceDashboardData,
  FinanceEntryType,
} from '../../../lib/api/finance.api';
import { ADMIN_FINANCE_EXPENSES_ENABLED } from '../../../lib/config/admin-features';
import { formatCurrencyPEN } from '../../../lib/utils/format-currency';
import { ConfirmDeleteModal } from '../../../components/admin/modals/ConfirmDeleteModal';

type LedgerSubTab = 'web_sales' | 'batches' | 'manual';

const PAGE_SIZE = 12;

const CATEGORY_OPTIONS: { value: FinanceCategory; label: string; type: FinanceEntryType }[] = [
  { value: 'DTF_SUPPLIES', label: 'Insumos DTF (film, tintas, polvo)', type: 'EXPENSE' },
  { value: 'PACKAGING', label: 'Empaque, bolsas y etiquetas', type: 'EXPENSE' },
  { value: 'MARKETING', label: 'Publicidad / TikTok / Meta Ads', type: 'EXPENSE' },
  { value: 'SHIPPING_COST', label: 'Movilidad / Envíos / Shalom', type: 'EXPENSE' },
  { value: 'WORKSHOP_OVERHEAD', label: 'Operación de taller (luz, alquiler, mano de obra)', type: 'EXPENSE' },
  { value: 'OTHER', label: 'Otro gasto operativo', type: 'EXPENSE' },
  { value: 'MANUAL_SALE', label: 'Venta presencial / WhatsApp directo', type: 'INCOME' },
];

const ORDER_STATUS_BADGES: Record<string, { label: string; cls: string }> = {
  PENDING_PAYMENT: { label: 'Por validar', cls: 'bg-amber-50 text-amber-800 border-amber-200' },
  CONFIRMED: { label: 'Pagado', cls: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
  IN_CUTTING: { label: 'En corte', cls: 'bg-blue-50 text-blue-800 border-blue-200' },
  DTF_PRINTING: { label: 'Estampado DTF', cls: 'bg-indigo-50 text-indigo-800 border-indigo-200' },
  READY: { label: 'Listo', cls: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
  COMPLETED: { label: 'Despachado', cls: 'bg-neutral-900 text-white border-neutral-900' },
  CANCELLED: { label: 'Cancelado', cls: 'bg-red-50 text-red-700 border-red-200' },
};

function getTodayPeruInput(): string {
  const now = new Date(Date.now() - 5 * 60 * 60 * 1000);
  return now.toISOString().slice(0, 10);
}

function formatDateShort(iso: string): string {
  try {
    return new Intl.DateTimeFormat('es-PE', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      timeZone: 'America/Lima',
    }).format(new Date(iso));
  } catch {
    return iso.slice(0, 10);
  }
}

interface FinanceLedgerSectionProps {
  data: FinanceDashboardData;
  showCreateForm: boolean;
  onToggleCreateForm: (open: boolean) => void;
  onCreateEntry: (payload: CreateFinanceEntryPayload) => Promise<void>;
  onDeleteEntry: (id: string) => Promise<void>;
}

export const FinanceLedgerSection: React.FC<FinanceLedgerSectionProps> = ({
  data,
  showCreateForm,
  onToggleCreateForm,
  onCreateEntry,
  onDeleteEntry,
}) => {
  const [subTab, setSubTab] = useState<LedgerSubTab>('web_sales');
  const [page, setPage] = useState(1);

  const [entryType, setEntryType] = useState<FinanceEntryType>('EXPENSE');
  const [category, setCategory] = useState<FinanceCategory>('DTF_SUPPLIES');
  const [concept, setConcept] = useState('');
  const [amount, setAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('YAPE');
  const [entryDate, setEntryDate] = useState(() => getTodayPeruInput());
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [entryToDelete, setEntryToDelete] = useState<{ id: string; concept: string } | null>(null);
  const [deleting, setDeleting] = useState(false);

  const handleSelectSubTab = (next: LedgerSubTab) => {
    setSubTab(next);
    setPage(1);
  };

  const handleTypeSwitch = (nextType: FinanceEntryType) => {
    setEntryType(nextType);
    setCategory(nextType === 'INCOME' ? 'MANUAL_SALE' : 'DTF_SUPPLIES');
  };

  const filteredCategories = useMemo(
    () => CATEGORY_OPTIONS.filter((c) => c.type === entryType),
    [entryType],
  );

  const totalItems =
    subTab === 'web_sales'
      ? data.webSales.length
      : subTab === 'batches'
      ? data.batchPurchases.length
      : data.manualEntries.length;

  const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const startIdx = (safePage - 1) * PAGE_SIZE;

  const visibleWebSales = data.webSales.slice(startIdx, startIdx + PAGE_SIZE);
  const visibleBatches = data.batchPurchases.slice(startIdx, startIdx + PAGE_SIZE);
  const visibleManual = data.manualEntries.slice(startIdx, startIdx + PAGE_SIZE);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const parsedAmount = Number(amount);
    if (!concept.trim()) {
      setFormError('Ingresa un concepto descriptivo.');
      return;
    }
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setFormError('Ingresa un monto válido mayor a S/ 0.00.');
      return;
    }

    try {
      setSaving(true);
      await onCreateEntry({
        type: entryType,
        category,
        concept: concept.trim(),
        amount: parsedAmount,
        paymentMethod,
        entryDate,
        notes: notes.trim() || undefined,
      });
      setConcept('');
      setAmount('');
      setNotes('');
      onToggleCreateForm(false);
      setSubTab('manual');
      setPage(1);
    } catch (err: unknown) {
      setFormError(err instanceof Error ? err.message : 'No se pudo guardar el movimiento.');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!entryToDelete) return;
    try {
      setDeleting(true);
      await onDeleteEntry(entryToDelete.id);
      setEntryToDelete(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="bg-white border border-[#e8e8e8] rounded-3xl p-4 sm:p-6 shadow-xs space-y-5">
      {ADMIN_FINANCE_EXPENSES_ENABLED && showCreateForm && (
        <form
          onSubmit={handleSubmit}
          className="p-4 sm:p-5 rounded-2xl border-2 border-[#121212] bg-[#fafafa] space-y-4"
        >
          <div className="flex items-center justify-between gap-2 border-b border-[#e5e5e5] pb-3">
            <div>
              <span className="text-[10px] font-mono uppercase tracking-[0.16em] text-[#9A7634] font-bold block">
                Libro de Caja Manual
              </span>
              <h4 className="text-sm font-extrabold uppercase tracking-tight text-[#121212]">
                Registrar Gasto Operativo o Venta Presencial
              </h4>
            </div>
            <button
              type="button"
              onClick={() => onToggleCreateForm(false)}
              className="p-1.5 rounded-lg text-neutral-500 hover:text-black hover:bg-neutral-200/70 cursor-pointer"
              aria-label="Cerrar formulario"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2 p-1 bg-white border border-[#e5e5e5] rounded-xl max-w-sm">
            <button
              type="button"
              onClick={() => handleTypeSwitch('EXPENSE')}
              className={`py-2 px-3 rounded-lg text-xs font-bold uppercase tracking-wider cursor-pointer transition ${
                entryType === 'EXPENSE'
                  ? 'bg-[#121212] text-white'
                  : 'text-neutral-600 hover:text-black'
              }`}
            >
              Egreso / Gasto
            </button>
            <button
              type="button"
              onClick={() => handleTypeSwitch('INCOME')}
              className={`py-2 px-3 rounded-lg text-xs font-bold uppercase tracking-wider cursor-pointer transition ${
                entryType === 'INCOME'
                  ? 'bg-emerald-700 text-white'
                  : 'text-neutral-600 hover:text-black'
              }`}
            >
              Ingreso Manual
            </button>
          </div>

          {formError && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
              {formError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 text-xs">
            <div className="sm:col-span-5 space-y-1">
              <label className="block text-[10px] uppercase tracking-wider font-bold text-neutral-600">
                Concepto *
              </label>
              <input
                type="text"
                required
                maxLength={160}
                placeholder={
                  entryType === 'EXPENSE'
                    ? 'Ej. Rollo film DTF 60cm, bolsas kraft, pauta TikTok...'
                    : 'Ej. Venta directa en feria / WhatsApp (2 polos Boxy)'
                }
                value={concept}
                onChange={(e) => setConcept(e.target.value)}
                className="w-full px-3 py-2.5 border border-[#cccccc] rounded-xl bg-white text-xs font-medium focus:outline-none focus:border-[#121212]"
              />
            </div>

            <div className="sm:col-span-4 space-y-1">
              <label className="block text-[10px] uppercase tracking-wider font-bold text-neutral-600">
                Categoría
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as FinanceCategory)}
                className="w-full px-3 py-2.5 border border-[#cccccc] rounded-xl bg-white text-xs font-semibold focus:outline-none focus:border-[#121212]"
              >
                {filteredCategories.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-3 space-y-1">
              <label className="block text-[10px] uppercase tracking-wider font-bold text-neutral-600">
                Monto (S/) *
              </label>
              <input
                type="number"
                required
                min="0.10"
                step="0.01"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full px-3 py-2.5 border border-[#cccccc] rounded-xl bg-white text-xs font-mono font-bold focus:outline-none focus:border-[#121212]"
              />
            </div>

            <div className="sm:col-span-3 space-y-1">
              <label className="block text-[10px] uppercase tracking-wider font-bold text-neutral-600">
                Método de Pago
              </label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="w-full px-3 py-2.5 border border-[#cccccc] rounded-xl bg-white text-xs font-semibold focus:outline-none focus:border-[#121212]"
              >
                <option value="YAPE">Yape</option>
                <option value="PLIN">Plin</option>
                <option value="TRANSFERENCIA">Transferencia bancaria</option>
                <option value="EFECTIVO">Efectivo</option>
                <option value="TARJETA">Tarjeta</option>
              </select>
            </div>

            <div className="sm:col-span-3 space-y-1">
              <label className="block text-[10px] uppercase tracking-wider font-bold text-neutral-600">
                Fecha
              </label>
              <input
                type="date"
                value={entryDate}
                onChange={(e) => setEntryDate(e.target.value)}
                className="w-full px-3 py-2.5 border border-[#cccccc] rounded-xl bg-white text-xs font-mono focus:outline-none focus:border-[#121212]"
              />
            </div>

            <div className="sm:col-span-6 space-y-1">
              <label className="block text-[10px] uppercase tracking-wider font-bold text-neutral-600">
                Nota / Comprobante (opcional)
              </label>
              <input
                type="text"
                maxLength={300}
                placeholder="Proveedor, boleta o referencia..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-3 py-2.5 border border-[#cccccc] rounded-xl bg-white text-xs focus:outline-none focus:border-[#121212]"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => onToggleCreateForm(false)}
              className="btn-dawn-secondary px-4 py-2 text-xs font-bold uppercase tracking-wider cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 rounded-full bg-[#121212] hover:bg-neutral-800 text-white text-xs font-bold uppercase tracking-wider inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50 transition"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{saving ? 'Guardando...' : 'Guardar Movimiento'}</span>
            </button>
          </div>
        </form>
      )}

      {/* Sub-tabs header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#f0f0f0] pb-4">
        {ADMIN_FINANCE_EXPENSES_ENABLED ? (
          <div className="inline-flex flex-wrap items-center gap-1.5 p-1 bg-[#fafafa] border border-[#e8e8e8] rounded-xl text-xs font-bold uppercase tracking-wider">
            <button
              type="button"
              onClick={() => handleSelectSubTab('web_sales')}
              className={`px-3.5 py-2 rounded-lg inline-flex items-center gap-1.5 cursor-pointer transition ${
                subTab === 'web_sales'
                  ? 'bg-[#121212] text-white'
                  : 'text-neutral-600 hover:text-black'
              }`}
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>Ventas Web ({data.webSales.length})</span>
            </button>

            <button
              type="button"
              onClick={() => handleSelectSubTab('batches')}
              className={`px-3.5 py-2 rounded-lg inline-flex items-center gap-1.5 cursor-pointer transition ${
                subTab === 'batches'
                  ? 'bg-[#121212] text-white'
                  : 'text-neutral-600 hover:text-black'
              }`}
            >
              <Package className="w-3.5 h-3.5" />
              <span>Compras de Lotes ({data.batchPurchases.length})</span>
            </button>

            <button
              type="button"
              onClick={() => handleSelectSubTab('manual')}
              className={`px-3.5 py-2 rounded-lg inline-flex items-center gap-1.5 cursor-pointer transition ${
                subTab === 'manual'
                  ? 'bg-[#121212] text-white'
                  : 'text-neutral-600 hover:text-black'
              }`}
            >
              <Receipt className="w-3.5 h-3.5" />
              <span>Gastos y Manuales ({data.manualEntries.length})</span>
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-4 h-4 text-[#9A7634]" />
            <h3 className="text-sm sm:text-base font-bold text-[#121212]">
              Detalle de Ventas ({data.webSales.length})
            </h3>
          </div>
        )}

        <span className="text-[11px] font-mono text-neutral-500">
          Página <strong className="text-[#121212]">{safePage}</strong> de {totalPages}
        </span>
      </div>

      {/* Table 1: Web Sales */}
      {subTab === 'web_sales' && (
        <div className="overflow-x-auto border border-[#e8e8e8] rounded-2xl">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-[#121212] text-white text-[10px] uppercase tracking-wider font-bold">
              <tr>
                <th className="py-3 px-3.5">Pedido / Fecha</th>
                <th className="py-3 px-3">Cliente</th>
                <th className="py-3 px-3 text-center">Línea / Und.</th>
                <th className="py-3 px-3 text-right">Prendas</th>
                <th className="py-3 px-3 text-right">Envío</th>
                <th className="py-3 px-3 text-right">Total</th>
                <th className="py-3 px-3.5 text-center">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f0f0f0]">
              {visibleWebSales.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-neutral-400">
                    No hay pedidos registrados en este periodo.
                  </td>
                </tr>
              ) : (
                visibleWebSales.map((sale) => {
                  const badge = ORDER_STATUS_BADGES[sale.status] || {
                    label: sale.status,
                    cls: 'bg-neutral-100 text-neutral-700 border-neutral-200',
                  };
                  return (
                    <tr key={sale.id} className="hover:bg-[#fafafa]">
                      <td className="py-3 px-3.5 whitespace-nowrap">
                        <span className="font-mono font-bold text-[#121212] block">
                          {sale.orderNumber}
                        </span>
                        <span className="text-[11px] text-neutral-500">
                          {formatDateShort(sale.createdAt)}
                        </span>
                      </td>
                      <td className="py-3 px-3">
                        <span className="font-semibold text-[#121212] block">
                          {sale.customerName}
                        </span>
                        <span className="text-[11px] font-mono text-neutral-500">
                          {sale.operationCode ? `OP ${sale.operationCode}` : sale.deliveryMode}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-center whitespace-nowrap">
                        <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold bg-neutral-100 text-neutral-700">
                          {sale.hasCustomDtf ? 'DTF Custom' : 'Catálogo'} · {sale.units}u
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right font-mono text-neutral-700 whitespace-nowrap">
                        {formatCurrencyPEN(sale.productAmount)}
                      </td>
                      <td className="py-3 px-3 text-right font-mono text-neutral-500 whitespace-nowrap">
                        {formatCurrencyPEN(sale.shippingCost)}
                      </td>
                      <td className="py-3 px-3 text-right font-mono font-extrabold text-[#121212] whitespace-nowrap">
                        {formatCurrencyPEN(sale.totalAmount)}
                      </td>
                      <td className="py-3 px-3.5 text-center whitespace-nowrap">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${badge.cls}`}
                        >
                          {badge.label}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Table 2: Inventory Batch Purchases */}
      {subTab === 'batches' && (
        <div className="overflow-x-auto border border-[#e8e8e8] rounded-2xl">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-[#121212] text-white text-[10px] uppercase tracking-wider font-bold">
              <tr>
                <th className="py-3 px-3.5">Lote / Fecha</th>
                <th className="py-3 px-3">Proveedor</th>
                <th className="py-3 px-3 text-center">Prendas</th>
                <th className="py-3 px-3.5 text-right">Costo Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f0f0f0]">
              {visibleBatches.length === 0 ? (
                <tr>
                  <td colSpan={4} className="p-8 text-center text-neutral-400">
                    No hay ingresos de lotes en este periodo.
                  </td>
                </tr>
              ) : (
                visibleBatches.map((batch) => (
                  <tr key={batch.id} className="hover:bg-[#fafafa]">
                    <td className="py-3 px-3.5 whitespace-nowrap">
                      <span className="font-mono font-bold text-[#121212] block">
                        {batch.batchNumber}
                      </span>
                      <span className="text-[11px] text-neutral-500">
                        {formatDateShort(batch.receivedAt)}
                      </span>
                    </td>
                    <td className="py-3 px-3">
                      <span className="font-semibold text-[#121212] block">{batch.supplier}</span>
                      {batch.notes && (
                        <span className="text-[11px] text-neutral-500">{batch.notes}</span>
                      )}
                    </td>
                    <td className="py-3 px-3 text-center font-mono font-bold text-neutral-700 whitespace-nowrap">
                      {batch.totalUnits} und. ({batch.itemsCount} SKU)
                    </td>
                    <td className="py-3 px-3.5 text-right font-mono font-extrabold whitespace-nowrap">
                      {batch.hasCostInfo ? (
                        <span className="text-red-700">-{formatCurrencyPEN(batch.totalCost)}</span>
                      ) : (
                        <span className="text-neutral-400 font-normal">Sin costo registrado</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Table 3: Manual Entries */}
      {subTab === 'manual' && (
        <div className="overflow-x-auto border border-[#e8e8e8] rounded-2xl">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-[#121212] text-white text-[10px] uppercase tracking-wider font-bold">
              <tr>
                <th className="py-3 px-3.5">Fecha</th>
                <th className="py-3 px-3">Concepto y Rubro</th>
                <th className="py-3 px-3 text-center">Método</th>
                <th className="py-3 px-3 text-right">Monto</th>
                <th className="py-3 px-3.5 text-right">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f0f0f0]">
              {visibleManual.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-neutral-400">
                    No hay gastos operativos ni ingresos manuales en este periodo.
                  </td>
                </tr>
              ) : (
                visibleManual.map((entry) => {
                  const catLabel =
                    CATEGORY_OPTIONS.find((c) => c.value === entry.category)?.label ||
                    entry.category;
                  const isIncome = entry.type === 'INCOME';
                  return (
                    <tr key={entry.id} className="hover:bg-[#fafafa]">
                      <td className="py-3 px-3.5 font-mono text-neutral-600 whitespace-nowrap">
                        {formatDateShort(entry.entryDate)}
                      </td>
                      <td className="py-3 px-3">
                        <span className="font-semibold text-[#121212] block">{entry.concept}</span>
                        <span className="text-[11px] text-neutral-500">
                          {catLabel}
                          {entry.notes ? ` · ${entry.notes}` : ''}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-center whitespace-nowrap">
                        <span className="px-2 py-0.5 rounded-full bg-neutral-100 text-neutral-700 font-mono text-[10px] font-bold">
                          {entry.paymentMethod}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right font-mono font-extrabold whitespace-nowrap">
                        <span className={isIncome ? 'text-emerald-700' : 'text-red-700'}>
                          {isIncome ? '+' : '-'}
                          {formatCurrencyPEN(entry.amount)}
                        </span>
                      </td>
                      <td className="py-3 px-3.5 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() =>
                            setEntryToDelete({ id: entry.id, concept: entry.concept })
                          }
                          className="p-1.5 rounded-lg border border-neutral-200 text-neutral-400 hover:text-red-600 hover:border-red-300 hover:bg-red-50 transition cursor-pointer"
                          title="Eliminar movimiento"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-end gap-2 pt-1">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="px-3 py-1.5 rounded-xl border border-[#e5e5e5] text-xs font-bold inline-flex items-center gap-1 disabled:opacity-40 cursor-pointer"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            Anterior
          </button>
          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="px-3 py-1.5 rounded-xl border border-[#e5e5e5] text-xs font-bold inline-flex items-center gap-1 disabled:opacity-40 cursor-pointer"
          >
            Siguiente
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {entryToDelete && (
        <ConfirmDeleteModal
          title="¿Eliminar Movimiento Financiero?"
          itemName={entryToDelete.concept}
          description="¿Deseas eliminar permanentemente el registro"
          confirmButtonText="Sí, Eliminar"
          isDeleting={deleting}
          onConfirm={handleConfirmDelete}
          onCancel={() => setEntryToDelete(null)}
        />
      )}
    </div>
  );
};
