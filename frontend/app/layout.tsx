import './globals.css';
import React from 'react';
import { AuthRouteGuard } from '../components/auth/AuthRouteGuard';
import { CartProvider } from '../features/cart/context/CartContext';
import { CartDrawer } from '../features/cart/components/CartDrawer';

export const metadata = {
  title: 'AMIAS — Oficial & Custom Apparel',
  description: 'Catálogo oficial de indumentaria para conciertos y giras en Lima, Perú.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@500;600;700&display=swap"
        />
      </head>
      <body
        suppressHydrationWarning
        className="font-sans antialiased selection:bg-neutral-900 selection:text-white min-h-screen flex flex-col"
      >
        <AuthRouteGuard>
          <CartProvider>
            {children}
            <CartDrawer />
          </CartProvider>
        </AuthRouteGuard>
      </body>
    </html>
  );
}
