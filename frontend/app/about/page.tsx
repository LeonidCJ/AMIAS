import type { Metadata } from 'next';
import React from 'react';
import { StorefrontShell } from '../../components/layout/StorefrontShell';
import { RevealOnScroll } from '../../components/ui/RevealOnScroll';
import { AboutHeroSection } from '../../features/about/components/AboutHeroSection';
import { AboutPipelineSection } from '../../features/about/components/AboutPipelineSection';
import { AboutSizeChartSection } from '../../features/about/components/AboutSizeChartSection';
import { AboutCareAndCtaSection } from '../../features/about/components/AboutCareAndCtaSection';

export const metadata: Metadata = {
  title: 'Nosotros y Guía de Tallas',
  description:
    'Conoce el estándar textil 20/1 y 24/1 de AMIAS Textile Studio, el proceso DTF en 4 etapas y la tabla oficial de medidas.',
};

export default function AboutPage() {
  return (
    <StorefrontShell mainClassName="flex-1 w-full pb-12 sm:pb-16 space-y-12 sm:space-y-16">
      <AboutHeroSection />
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12 space-y-12 sm:space-y-16">
        <RevealOnScroll>
          <AboutPipelineSection />
        </RevealOnScroll>
        <RevealOnScroll delayMs={80}>
          <AboutSizeChartSection profileHref="/profile" />
        </RevealOnScroll>
        <RevealOnScroll delayMs={100}>
          <AboutCareAndCtaSection />
        </RevealOnScroll>
      </div>
    </StorefrontShell>
  );
}
