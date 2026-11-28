import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Header } from '../components/layout/Header';

export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-white text-[#121212] font-sans flex flex-col justify-between">
      <Header />

      <main className="flex-1 flex items-center justify-center px-6 py-16">
        <div className="max-w-md w-full text-center space-y-5">
          <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#9A7634] font-semibold block">
            Error 404
          </span>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-[#121212]">
            Página no encontrada
          </h1>
          <p className="text-xs sm:text-sm text-neutral-500 leading-relaxed">
            El enlace que abriste no existe o cambió de ubicación dentro del catálogo.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              href="/catalog"
              className="h-11 px-6 rounded-full bg-[#121212] hover:bg-[#262626] text-white text-xs font-semibold inline-flex items-center gap-2 transition"
            >
              <span>Ver Catálogo</span>
              <ArrowRight className="w-4 h-4 text-[#E6C987]" />
            </Link>
            <Link
              href="/"
              className="h-11 px-6 rounded-full border border-[#d4d4d4] hover:border-[#121212] text-xs font-semibold inline-flex items-center transition"
            >
              Volver al inicio
            </Link>
          </div>
        </div>
      </main>

      <footer className="border-t border-[#e8e8e8] bg-[#fbfbfb] py-8 text-center text-[11px] text-neutral-400">
        © 2026 AMIAS Textile Studio. Lima, Perú.
      </footer>
    </div>
  );
}
