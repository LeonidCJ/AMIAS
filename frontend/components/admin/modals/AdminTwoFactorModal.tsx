'use client';

import React from 'react';
import { X } from 'lucide-react';
import { TwoFactorSetupCard } from '../../../features/auth/components/TwoFactorSetupCard';

interface AdminTwoFactorModalProps {
  authToken: string;
  onClose: () => void;
}

export const AdminTwoFactorModal: React.FC<AdminTwoFactorModalProps> = ({
  authToken,
  onClose,
}) => {
  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-[2px] z-50 flex items-center justify-center p-4 font-sans overflow-y-auto">
      <div className="relative w-full max-w-2xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar configuración 2FA"
          className="absolute top-5 right-5 z-10 w-8 h-8 rounded-full flex items-center justify-center text-neutral-500 hover:text-[#121212] hover:bg-neutral-100 cursor-pointer transition"
        >
          <X className="w-5 h-5" />
        </button>
        <TwoFactorSetupCard token={authToken} />
      </div>
    </div>
  );
};
