'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Search, Ruler, Sparkles, AlertCircle } from 'lucide-react';
import { ordersApi } from '../../../lib/api';
import { getErrorMessage } from '../../../lib/utils/error-message';
import {
  CustomerPatternResults,
  PatternHistoryResponse,
} from '../../../features/orders-history/components/CustomerPatternResults';

interface ApiPatternCutRow {
  name?: string;
  cutName: string;
  grammageGsm: number;
  count: number;
}

interface ApiPatternOrderItemRow {
  id?: string;
  productName: string;
  concertEventName?: string;
  cutName?: string;
  sizeLabel?: string;
  chestCm?: number;
  lengthCm?: number;
  shoulderCm?: number;
  quantity: number;
  unitPrice: number;
}

interface ApiPatternOrderRow {
  id: string;
  orderNumber: string;
  status: string;
  totalAmount: number;
  readyAt?: string | null;
  estimatedDeliveryAt?: string | null;
  updatedAt?: string | null;
  createdAt: string;
  items?: ApiPatternOrderItemRow[];
}

export default function CustomerHistoryPage() {
  const [phoneQuery, setPhonePhoneQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<PatternHistoryResponse | null>(null);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setData(null);

    if (!phoneQuery.trim()) {
      setError('Ingresa tu número de teléfono para buscar tu historial.');
      return;
    }

    try {
      setLoading(true);
      const responseData = await ordersApi.getCustomerProfileAndPattern(phoneQuery.trim());

      const allOrders: ApiPatternOrderRow[] = [
        ...(responseData.activeOrder ? [responseData.activeOrder] : []),
        ...(responseData.completedOrdersHistory || []),
      ];

      setData({
        customerPhone: responseData.profile?.customerPhone || phoneQuery.trim(),
        customerName: responseData.profile?.customerName || 'Cliente AMIAS',
        totalOrdersCount: allOrders.length,
        preferredCuts: (responseData.preferredCuts || []).map((c: ApiPatternCutRow) => ({
          cutName: c.name || c.cutName,
          grammageGsm: c.grammageGsm,
          count: c.count,
        })),
        anatomicalMeasurements: responseData.anatomicalMeasurements || [],
        ordersHistory: allOrders.map((o) => ({
          id: o.id,
          orderNumber: o.orderNumber,
          status: o.status,
          totalAmount: o.totalAmount,
          readyAt: o.readyAt || null,
          estimatedDeliveryAt: o.estimatedDeliveryAt || null,
          updatedAt: o.updatedAt || null,
          createdAt: o.createdAt,
          items: (o.items || []).map((i, idx) => ({
            id: i.id || `${o.id}-${idx}`,
            productName: i.productName,
            concertEvent: i.concertEventName || 'Gira Oficial',
            cutName: i.cutName || 'Oversize Boxy',
            sizeLabel: i.sizeLabel || 'L',
            chestCm: i.chestCm || 58,
            lengthCm: i.lengthCm || 74,
            shoulderCm: i.shoulderCm || 21,
            quantity: i.quantity,
            unitPrice: i.unitPrice,
          })),
        })),
      });
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Error inesperado al buscar tu historial.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white text-[#121212] font-sans selection:bg-neutral-900 selection:text-white overflow-x-clip">
      <div className="bg-[#121212] text-white text-[9.5px] sm:text-[11px] tracking-[0.06em] sm:tracking-[0.15em] uppercase text-center py-2 sm:py-2.5 px-3 sm:px-4 font-semibold flex items-center justify-center gap-1.5 sm:gap-2">
        <Sparkles className="w-3.5 h-3.5 text-amber-300 shrink-0" />
        <span>SEGUIMIENTO DE PEDIDOS Y PATRONAJE ANATÓMICO HISTÓRICO • AMIAS</span>
      </div>

      <header className="border-b border-[#e8e8e8] bg-white sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 h-16 sm:h-20 flex items-center justify-between gap-3">
          <Link href="/" className="text-left shrink-0">
            <span className="text-xl sm:text-2xl font-extrabold tracking-[-0.04em] uppercase block leading-none text-[#121212]">
              AMIAS
            </span>
            <span className="text-[9px] sm:text-[10px] tracking-[0.2em] sm:tracking-[0.25em] text-neutral-400 uppercase font-sans mt-1 block">
              Textile Studio Lima
            </span>
          </Link>
          <div className="text-[11px] sm:text-xs uppercase font-semibold text-neutral-700 flex items-center gap-1.5 text-right">
            <Ruler className="w-4 h-4 text-neutral-900 shrink-0" />
            <span>Mis Medidas y Pedidos</span>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-6 sm:space-y-10">
        <section className="bg-[#f6f6f6] border border-[#e8e8e8] rounded-3xl p-5 sm:p-10 space-y-4 shadow-sm">
          <div className="space-y-1.5 text-center sm:text-left">
            <span className="text-[10px] sm:text-xs uppercase tracking-[0.2em] sm:tracking-[0.25em] font-semibold text-neutral-500 block">
              CONSULTA EN TIEMPO REAL • AMIAS STUDIO
            </span>
            <h1 className="text-2xl sm:text-3xl font-bold uppercase tracking-tight text-[#121212]">
              Historial de Patronaje y Rastreo de Pedidos
            </h1>
            <p className="text-xs text-neutral-600 leading-relaxed max-w-xl mx-auto sm:mx-0">
              Ingresa tu número de teléfono registrado en WhatsApp para ver el estado de tu pedido en tiempo real y consultar tus medidas corporales de referencia.
            </p>
          </div>

          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3 pt-2">
            <input
              type="tel"
              required
              value={phoneQuery}
              onChange={(e) => setPhonePhoneQuery(e.target.value)}
              placeholder="Ej. 987654321"
              className="px-4 py-3 border border-[#cccccc] rounded-xl text-xs focus:outline-none focus:border-[#121212] flex-1 font-mono"
            />
            <button
              type="submit"
              disabled={loading}
              className="btn-dawn-primary px-6 py-3 text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-2"
            >
              <Search className="w-4 h-4" />
              <span>{loading ? 'Buscando...' : 'Consultar Mi Historial'}</span>
            </button>
          </form>
        </section>

        {error && (
          <div className="p-4 bg-red-50 border border-red-300 rounded-2xl text-red-800 text-xs font-semibold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-600" />
            <span>{error}</span>
          </div>
        )}

        {data && <CustomerPatternResults data={data} />}
      </main>
    </div>
  );
}
