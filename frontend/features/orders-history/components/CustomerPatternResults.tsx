import React from 'react';
import { Ruler, Scissors, ShoppingBag, Calendar } from 'lucide-react';
import { OrderTracker } from '../../../components/tracker/OrderTracker';
import { formatCurrencyPEN } from '../../../lib/utils/format-currency';

export interface PreferredCut {
  cutName: string;
  grammageGsm: number;
  count: number;
}

export interface AnatomicalMeasurement {
  label: string;
  chestCm: number;
  lengthCm: number;
  shoulderCm: number;
  heightRef: string | null;
  count: number;
}

export interface OrderHistoryItem {
  id: string;
  orderNumber: string;
  status: string;
  totalAmount: number;
  readyAt?: string | null;
  estimatedDeliveryAt?: string | null;
  updatedAt?: string | null;
  createdAt: string;
  items: {
    id?: string;
    productName: string;
    concertEvent: string;
    cutName: string;
    sizeLabel: string;
    chestCm: number;
    lengthCm: number;
    shoulderCm: number;
    quantity: number;
    unitPrice: number;
  }[];
}

export interface PatternHistoryResponse {
  customerPhone: string;
  customerName: string;
  totalOrdersCount: number;
  preferredCuts: PreferredCut[];
  anatomicalMeasurements: AnatomicalMeasurement[];
  ordersHistory: OrderHistoryItem[];
}

interface CustomerPatternResultsProps {
  data: PatternHistoryResponse;
}

export const CustomerPatternResults: React.FC<CustomerPatternResultsProps> = ({ data }) => {
  return (
    <div className="space-y-10">
      {data.ordersHistory && data.ordersHistory.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-lg font-bold uppercase text-[#121212] flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-neutral-800" />
            Rastreo de Pedido Activo
          </h2>
          <OrderTracker
            currentStatus={data.ordersHistory[0].status}
            orderNumber={data.ordersHistory[0].orderNumber}
            updatedAt={
              data.ordersHistory[0].readyAt ||
              data.ordersHistory[0].updatedAt ||
              data.ordersHistory[0].createdAt
            }
          />
        </section>
      )}

      <section className="bg-white border border-[#e8e8e8] rounded-3xl p-6 sm:p-8 space-y-6 shadow-sm">
        <div className="border-b border-[#e8e8e8] pb-4 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-mono text-neutral-400 uppercase tracking-widest block">
              MEDIDAS ANATÓMICAS DE REFERENCIA
            </span>
            <h2 className="text-xl font-bold uppercase text-[#121212] flex items-center gap-2 mt-0.5">
              <Ruler className="w-5 h-5 text-neutral-800" />
              Mis Medidas y Patronaje Histórico
            </h2>
          </div>
          <span className="text-xs font-semibold text-neutral-600 bg-neutral-100 border border-neutral-200 px-3 py-1 rounded-full">
            {data.customerName}
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-700">
              Dimensiones de Tallas Utilizadas (cm)
            </h3>
            <div className="border border-[#e8e8e8] rounded-2xl overflow-hidden">
              <table className="w-full text-left text-xs font-sans">
                <thead className="bg-[#fafafa] border-b border-[#e8e8e8] text-[10px] uppercase font-bold text-neutral-500">
                  <tr>
                    <th className="p-3">Talla</th>
                    <th className="p-3">Ancho Pecho</th>
                    <th className="p-3">Largo Total</th>
                    <th className="p-3">Caída Hombro</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f0f0f0] text-neutral-800">
                  {data.anatomicalMeasurements.map((m, idx) => (
                    <tr key={idx} className="hover:bg-neutral-50">
                      <td className="p-3 font-bold font-mono">Talla {m.label}</td>
                      <td className="p-3">{m.chestCm} cm</td>
                      <td className="p-3">{m.lengthCm} cm</td>
                      <td className="p-3">{m.shoulderCm} cm</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-700 flex items-center gap-1.5">
              <Scissors className="w-3.5 h-3.5 text-neutral-500" />
              Cortes &amp; Siluetas Preferidas
            </h3>
            <div className="space-y-2">
              {data.preferredCuts.map((cut, idx) => (
                <div
                  key={idx}
                  className="p-3.5 border border-[#e8e8e8] bg-[#fafafa] rounded-2xl flex items-center justify-between text-xs"
                >
                  <div>
                    <span className="font-bold text-[#121212] block">{cut.cutName}</span>
                    <span className="text-[10px] text-neutral-500 font-mono">
                      Gramaje: {cut.grammageGsm}g GSM
                    </span>
                  </div>
                  <span className="text-[10px] font-bold bg-[#121212] text-white px-2.5 py-1 rounded-full">
                    {cut.count} pedido{cut.count === 1 ? '' : 's'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-bold uppercase text-[#121212] flex items-center gap-2">
          <Calendar className="w-5 h-5 text-neutral-800" />
          Historial Completo de Pedidos
        </h2>

        <div className="space-y-4">
          {data.ordersHistory.map((order) => (
            <div
              key={order.id}
              className="border border-[#e8e8e8] rounded-2xl p-6 bg-white space-y-4 shadow-sm"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#e8e8e8] pb-3 text-xs">
                <div className="flex items-center gap-3">
                  <span className="font-mono font-extrabold text-sm text-[#121212]">
                    {order.orderNumber}
                  </span>
                  <span className="text-neutral-400">
                    {new Date(order.createdAt).toLocaleDateString('es-PE')}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-mono font-bold text-[#121212]">
                    {formatCurrencyPEN(order.totalAmount)}
                  </span>
                </div>
              </div>

              <div className="divide-y divide-neutral-100 text-xs font-sans">
                {order.items.map((item) => (
                  <div key={item.id} className="py-2 flex items-center justify-between">
                    <div>
                      <span className="font-bold text-[#121212]">{item.productName}</span>
                      <span className="text-[11px] text-neutral-500 block">
                        Gira: {item.concertEvent} • Corte: {item.cutName} • Talla: {item.sizeLabel} ({item.chestCm}x{item.lengthCm}cm)
                      </span>
                    </div>
                    <span className="font-mono font-bold text-neutral-700">
                      x{item.quantity}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
