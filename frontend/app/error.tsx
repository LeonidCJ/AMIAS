'use client';

import React, { useEffect } from 'react';
import { ConnectionFallbackCard } from '../components/ui/BrandStateViews';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Error inesperado en AMIAS:', error);
  }, [error]);

  return (
    <div className="min-h-screen bg-[#fafafa] flex items-center justify-center p-6 font-sans">
      <div className="w-full max-w-2xl">
        <ConnectionFallbackCard
          title="Ocurrió un problema inesperado"
          description="La vista encontró una falla temporal. Intenta recargar esta sección o regresa al inicio."
          onRetry={reset}
          homeHref="/"
        />
      </div>
    </div>
  );
}
