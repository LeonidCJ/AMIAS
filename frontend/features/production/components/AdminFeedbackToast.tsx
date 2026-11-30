'use client';

import React from 'react';
import { AlertCircle, CheckCircle2, MessageCircle, X } from 'lucide-react';
import { generateRejectionWhatsAppLink } from '../../../lib/utils/whatsapp-link';

interface AdminFeedbackToastProps {
  feedback: { type: 'success' | 'error'; text: string };
  cancelledTarget?: {
    orderNumber: string;
    customerName: string;
    customerPhone: string;
    reason: string;
  } | null;
  onDismiss: () => void;
}

export const AdminFeedbackToast: React.FC<AdminFeedbackToastProps> = ({
  feedback,
  cancelledTarget,
  onDismiss,
}) => {
  return (
    <div
      role="status"
      className={`fixed bottom-6 right-6 z-50 max-w-md w-[calc(100vw-3rem)] p-4 border text-xs font-semibold flex flex-col gap-3 rounded-2xl shadow-xl ${
        feedback.type === 'success'
          ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
          : 'bg-red-50 border-red-300 text-red-900'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-2.5">
          {feedback.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
          ) : (
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
          )}
          <span className="leading-relaxed">{feedback.text}</span>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Cerrar notificación"
          className="p-1 rounded-full text-neutral-500 hover:text-neutral-900 hover:bg-black/5 transition shrink-0 cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
      {cancelledTarget && feedback.type === 'success' && (
        <a
          href={generateRejectionWhatsAppLink(cancelledTarget)}
          target="_blank"
          rel="noopener noreferrer"
          className="h-9 px-4 rounded-full bg-[#121212] hover:bg-[#262626] text-white text-xs font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap transition self-start"
        >
          <MessageCircle className="w-3.5 h-3.5 text-[#E6C987]" />
          <span>Avisar por WhatsApp ({cancelledTarget.customerPhone})</span>
        </a>
      )}
    </div>
  );
};
