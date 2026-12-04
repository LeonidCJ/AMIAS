import React, { useState } from 'react';
import { QrCode, CreditCard, Copy, Check, Building2 } from 'lucide-react';
import { PaymentMethodTab } from '../types/checkout.types';

const ACCOUNT_HOLDER = 'ANA MARIA HUAMANI CALUA';
const YAPE_PHONE_DISPLAY = '910 421 655';
const YAPE_PHONE_RAW = '910421655';
const YAPE_QR_IMAGE_URL = (process.env.NEXT_PUBLIC_YAPE_QR_URL || '').trim();
const BCP_ACCOUNT = '19170436230005';
const INTERBANK_CCI = '00219117043623000551';

const TAB_LABELS: { id: PaymentMethodTab; label: string }[] = [
  { id: 'yape', label: 'Yape' },
  { id: 'bcp', label: 'BCP' },
  { id: 'cci', label: 'CCI Otros Bancos' },
];

export const CheckoutPaymentMethodsBox: React.FC = () => {
  const [activePaymentTab, setActivePaymentTab] = useState<PaymentMethodTab>('yape');
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [qrImageError, setQrImageError] = useState(false);

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(label);
    setTimeout(() => setCopiedField(null), 2000);
  };

  return (
    <div className="border border-[#e8e8e8] bg-white rounded-2xl overflow-hidden shadow-sm">
      <div className="flex border-b border-[#e8e8e8] bg-[#fafafa] p-1 gap-1">
        {TAB_LABELS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActivePaymentTab(tab.id)}
            className={`flex-1 py-2.5 text-xs font-bold uppercase tracking-wider transition rounded-xl cursor-pointer ${
              activePaymentTab === tab.id
                ? 'bg-white text-[#121212] shadow-sm border border-[#C9A45C]/50'
                : 'text-neutral-400 hover:text-neutral-900'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="p-6 sm:p-8 space-y-6">
        {activePaymentTab === 'yape' && (
          <div className="flex flex-col sm:flex-row items-center gap-6 sm:gap-8">
            {YAPE_QR_IMAGE_URL && !qrImageError ? (
              <div className="w-44 h-44 bg-white p-2 rounded-2xl flex items-center justify-center border border-[#C9A45C]/50 shadow-xs shrink-0 overflow-hidden">
                <img
                  src={YAPE_QR_IMAGE_URL}
                  alt={`QR Yape oficial ${ACCOUNT_HOLDER}`}
                  onError={() => setQrImageError(true)}
                  className="w-full h-full object-contain rounded-xl"
                />
              </div>
            ) : (
              <div className="w-44 h-44 bg-[#121212] text-white p-4 rounded-2xl flex flex-col items-center justify-center border border-[#C9A45C]/40 shadow-inner text-center shrink-0">
                <QrCode className="w-24 h-24 text-[#E6C987]" />
                <span className="text-[10px] uppercase font-bold tracking-widest mt-2 text-[#E6C987]">
                  YAPE OFICIAL AMIAS
                </span>
              </div>
            )}

            <div className="space-y-4 text-xs font-sans flex-1 w-full text-center sm:text-left">
              <div>
                <span className="text-[10px] text-neutral-400 uppercase tracking-widest font-semibold block">
                  Titular de la cuenta
                </span>
                <span className="text-sm font-bold text-[#121212]">{ACCOUNT_HOLDER}</span>
              </div>

              <div>
                <span className="text-[10px] text-neutral-400 uppercase tracking-widest font-semibold block">
                  Número Yape
                </span>
                <div className="flex items-center justify-center sm:justify-start gap-2 mt-1">
                  <span className="text-base font-mono font-bold text-[#121212]">
                    {YAPE_PHONE_DISPLAY}
                  </span>
                  <button
                    type="button"
                    onClick={() => copyToClipboard(YAPE_PHONE_RAW, 'phone')}
                    className="px-3 py-1.5 text-[10px] uppercase font-bold border border-neutral-300 rounded-lg hover:border-[#C9A45C] flex items-center gap-1 transition cursor-pointer"
                  >
                    {copiedField === 'phone' ? (
                      <Check className="w-3 h-3 text-emerald-600" />
                    ) : (
                      <Copy className="w-3 h-3" />
                    )}
                    <span>{copiedField === 'phone' ? 'Copiado' : 'Copiar'}</span>
                  </button>
                </div>
              </div>

              <p className="text-[11px] text-neutral-500 bg-neutral-50 p-3 rounded-xl border border-neutral-200">
                Al yapear, verifica que el destinatario sea <strong>{ACCOUNT_HOLDER}</strong> y adjunta tu captura como comprobante.
              </p>
            </div>
          </div>
        )}

        {activePaymentTab === 'bcp' && (
          <div className="space-y-4 text-xs font-sans">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-blue-600" />
                <span className="font-bold text-sm">Cuenta Bancaria BCP</span>
              </div>
              <span className="text-[11px] font-semibold text-neutral-500">{ACCOUNT_HOLDER}</span>
            </div>

            <div className="bg-neutral-50 p-4 rounded-xl border border-neutral-200 space-y-3 font-mono">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <span className="text-[10px] text-neutral-400 block">Número de Cuenta BCP:</span>
                  <span className="font-bold text-[#121212] text-sm">{BCP_ACCOUNT}</span>
                </div>
                <button
                  type="button"
                  onClick={() => copyToClipboard(BCP_ACCOUNT, 'bcp_cta')}
                  className="px-3 py-1.5 text-[10px] uppercase font-bold border border-neutral-300 rounded-lg bg-white hover:border-[#C9A45C] cursor-pointer"
                >
                  {copiedField === 'bcp_cta' ? 'Copiado' : 'Copiar'}
                </button>
              </div>

              <div className="flex items-center justify-between gap-2 border-t border-neutral-200 pt-3">
                <div>
                  <span className="text-[10px] text-neutral-400 block">CCI (Interbancario):</span>
                  <span className="font-bold text-[#121212]">{INTERBANK_CCI}</span>
                </div>
                <button
                  type="button"
                  onClick={() => copyToClipboard(INTERBANK_CCI, 'bcp_cci')}
                  className="px-3 py-1.5 text-[10px] uppercase font-bold border border-neutral-300 rounded-lg bg-white hover:border-[#C9A45C] cursor-pointer"
                >
                  {copiedField === 'bcp_cci' ? 'Copiado' : 'Copiar CCI'}
                </button>
              </div>
            </div>
          </div>
        )}

        {activePaymentTab === 'cci' && (
          <div className="space-y-4 text-xs font-sans">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <Building2 className="w-5 h-5 text-[#9A7634]" />
                <span className="font-bold text-sm">Transferencia CCI (BBVA, Interbank, Scotiabank)</span>
              </div>
              <span className="text-[11px] font-semibold text-neutral-500">{ACCOUNT_HOLDER}</span>
            </div>

            <div className="bg-neutral-50 p-4 rounded-xl border border-neutral-200 space-y-3 font-mono">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <span className="text-[10px] text-neutral-400 block">Cuenta CCI Otros Bancos:</span>
                  <span className="font-bold text-[#121212] text-sm">{INTERBANK_CCI}</span>
                </div>
                <button
                  type="button"
                  onClick={() => copyToClipboard(INTERBANK_CCI, 'cci_other')}
                  className="px-3 py-1.5 text-[10px] uppercase font-bold border border-neutral-300 rounded-lg bg-white hover:border-[#C9A45C] cursor-pointer"
                >
                  {copiedField === 'cci_other' ? 'Copiado' : 'Copiar CCI'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
