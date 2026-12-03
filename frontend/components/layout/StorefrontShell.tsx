import React from 'react';
import { Sparkles } from 'lucide-react';
import { Header } from './Header';
import {
  ChristmasAmbientSnow,
  ChristmasFooterPines,
  ChristmasHeaderLightsStrip,
} from '../holiday/ChristmasDecor';
import { ChristmasSnowToggle } from '../holiday/ChristmasSnowToggle';

const DEFAULT_ANNOUNCEMENT =
  'Envíos garantizados antes del show • Lima 2026 • Algodón 24/1 Reactivo';

interface StorefrontShellProps {
  children: React.ReactNode;
  announcementText?: string;
  mainClassName?: string;
  overlays?: React.ReactNode;
  footerPadding?: 'default' | 'compact';
}

export const StorefrontShell: React.FC<StorefrontShellProps> = ({
  children,
  announcementText = DEFAULT_ANNOUNCEMENT,
  mainClassName = 'flex-1',
  overlays,
  footerPadding = 'default',
}) => {
  return (
    <div className="min-h-screen overflow-x-clip bg-white text-[#121212] font-sans selection:bg-neutral-900 selection:text-white flex flex-col justify-between">
      <div className="bg-[#121212] text-white border-b border-[#C9A45C]/35 text-[9.5px] sm:text-[11px] tracking-[0.06em] sm:tracking-[0.15em] uppercase text-center py-2.5 px-3 sm:px-4 font-semibold flex items-center justify-center gap-1.5 sm:gap-2">
        <Sparkles className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
        <span>{announcementText}</span>
      </div>

      <Header />
      <ChristmasHeaderLightsStrip />
      <ChristmasAmbientSnow />

      <main className={mainClassName}>{children}</main>

      {overlays}

      <ChristmasFooterPines />

      <footer
        className={`border-t border-[#e8e8e8] bg-[#fbfbfb] ${
          footerPadding === 'compact' ? 'py-6' : 'py-8'
        } px-4 text-center text-[11px] text-neutral-400`}
      >
        <div className="max-w-[1440px] mx-auto flex flex-col sm:flex-row items-center justify-center gap-2.5 sm:gap-4">
          <span>© 2026 AMIAS Textile Studio. Todos los derechos reservados. Lima, Perú.</span>
          <ChristmasSnowToggle />
        </div>
      </footer>
    </div>
  );
};
