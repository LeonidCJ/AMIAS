'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Sparkles } from 'lucide-react';
import { Header } from '../../components/layout/Header';
import { RevealOnScroll } from '../../components/ui/RevealOnScroll';
import { inventoryApi } from '../../lib/api';
import {
  DEFAULT_SIZE_CHART,
  META_BY_LABEL,
  SizeRow,
} from '../../features/about/data/size-chart.data';
import { AboutHeroSection } from '../../features/about/components/AboutHeroSection';
import { AboutPipelineSection } from '../../features/about/components/AboutPipelineSection';
import { AboutSizeChartSection } from '../../features/about/components/AboutSizeChartSection';
import { AboutCareAndCtaSection } from '../../features/about/components/AboutCareAndCtaSection';

export default function AboutPage() {
  const router = useRouter();
  const [sizeRows, setSizeRows] = useState<SizeRow[]>(DEFAULT_SIZE_CHART);

  useEffect(() => {
    let cancelled = false;

    async function fetchOfficialSizes() {
      try {
        const data = await inventoryApi.getOfficialSizes();
        if (Array.isArray(data) && data.length > 0 && !cancelled) {
          setSizeRows(
            data.map((sz: any) => {
              const meta = META_BY_LABEL[sz.label] || {
                heightGuide: 'Estándar Boxy',
                weightGuide: 'Estándar',
                fitNote: 'Patronaje oficial AMIAS',
              };
              return {
                label: sz.label,
                chestCm: sz.chestCm,
                lengthCm: sz.lengthCm,
                shoulderCm: sz.shoulderCm,
                heightGuide: meta.heightGuide,
                weightGuide: meta.weightGuide,
                fitNote: meta.fitNote,
              };
            }),
          );
        }
      } catch {
        // Conserva la tabla por defecto si el backend no responde
      }
    }

    fetchOfficialSizes();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="min-h-screen bg-white text-[#121212] font-sans selection:bg-neutral-900 selection:text-white flex flex-col justify-between">
      <div className="bg-[#121212] text-white border-b border-[#C9A45C]/35 text-[10px] sm:text-[11px] tracking-[0.08em] sm:tracking-[0.15em] uppercase text-center py-2.5 px-4 font-semibold flex items-center justify-center gap-2">
        <Sparkles className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
        <span>Envíos garantizados antes del show • Lima 2026 • Algodón 24/1 Reactivo</span>
      </div>

      <Header />

      <main className="flex-1 w-full pb-16 space-y-16">
        <AboutHeroSection />
        <div className="max-w-[1440px] mx-auto px-6 lg:px-12 space-y-16">
          <RevealOnScroll>
            <AboutPipelineSection />
          </RevealOnScroll>
          <RevealOnScroll delayMs={80}>
            <AboutSizeChartSection
              sizeRows={sizeRows}
              onNavigateProfile={() => router.push('/profile')}
            />
          </RevealOnScroll>
          <RevealOnScroll delayMs={100}>
            <AboutCareAndCtaSection
              onNavigateCatalog={() => router.push('/catalog')}
              onNavigateCustom={() => router.push('/custom')}
            />
          </RevealOnScroll>
        </div>
      </main>

      <footer className="border-t border-[#e8e8e8] bg-[#fbfbfb] py-8 text-center text-[11px] text-neutral-400">
        © 2026 AMIAS Textile Studio. Todos los derechos reservados. Lima, Perú.
      </footer>
    </div>
  );
}
