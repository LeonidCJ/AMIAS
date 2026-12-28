import './globals.css';
import type { Metadata } from 'next';
import React from 'react';
import { Inter, JetBrains_Mono, Plus_Jakarta_Sans } from 'next/font/google';
import { AuthRouteGuard } from '../components/auth/AuthRouteGuard';
import { CartProvider } from '../features/cart/context/CartContext';
import { CartDrawer } from '../features/cart/components/CartDrawer';
import { FloatingWhatsAppButton } from '../components/layout/FloatingWhatsAppButton';
import { TopNavigationProgressBar } from '../components/ui/TopNavigationProgressBar';

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-inter',
  display: 'swap',
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['500', '600', '700', '800'],
  variable: '--font-display',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-mono',
  display: 'swap',
});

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
    images: [
      {
        url: '/images/hero-boxy-studio.jpg',
        alt: SITE_TITLE,
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: ['/images/hero-boxy-studio.jpg'],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="es"
      suppressHydrationWarning
      className={`${inter.variable} ${plusJakarta.variable} ${jetbrainsMono.variable}`}
    >
      <body
        suppressHydrationWarning
        className="font-sans antialiased selection:bg-neutral-900 selection:text-white min-h-screen flex flex-col"
      >
        <TopNavigationProgressBar />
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
