import './globals.css';
import type { Metadata } from 'next';
import React from 'react';
import { AuthRouteGuard } from '../components/auth/AuthRouteGuard';
import { CartProvider } from '../features/cart/context/CartContext';
import { CartDrawer } from '../features/cart/components/CartDrawer';
import { FloatingWhatsAppButton } from '../components/layout/FloatingWhatsAppButton';

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : 'https://amias-chi.vercel.app');

const SITE_TITLE = 'AMIAS Textile Studio — Oficial & Custom DTF';
const SITE_DESCRIPTION =
  'Polos Boxy en algodón peruano 240g y estampado DTF a medida para conciertos y giras en Lima, Perú.';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_TITLE,
    template: '%s | AMIAS Textile Studio',
  },
  description: SITE_DESCRIPTION,
  applicationName: 'AMIAS Textile Studio',
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    locale: 'es_PE',
    url: '/',
    siteName: 'AMIAS Textile Studio',
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
  twitter: {
    card: 'summary_large_image',
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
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
            <FloatingWhatsAppButton />
          </CartProvider>
        </AuthRouteGuard>
      </body>
    </html>
  );
}
