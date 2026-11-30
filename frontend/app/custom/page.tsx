'use client';

import React, { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { Header } from '../../components/layout/Header';
import { masterDataApi } from '../../lib/api';
import { DtfSvgGarmentCanvas } from '../../features/customizer/components/DtfSvgGarmentCanvas';
import { DtfCustomizerControlsPanel } from '../../features/customizer/components/DtfCustomizerControlsPanel';
import { ProductRequestModal } from '../../features/requests/components/ProductRequestModal';
import { SizeGuideDrawer } from '../../components/ui/SizeGuideDrawer';
import {
  CustomizerColorOption,
  CustomizerCutOption,
  CustomizerSizeOption,
  DTF_PRINT_ZONES,
  DtfArtworkAsset,
  DtfPlacementState,
  DtfSide,
  DtfZoneId,
  DtfZoneSpec,
  FALLBACK_CUSTOMIZER_COLORS,
  FALLBACK_CUSTOMIZER_CUTS,
  FALLBACK_CUSTOMIZER_SIZES,
  PRESET_DTF_ARTWORKS,
  clampPlacementToZone,
  getDefaultPlacementForZone,
  inferCutConfig,
  mapBackendPrintZonesToSpecs,
} from '../../features/customizer/types/customizer.types';

const SIZE_ORDER = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
const DEFAULT_ZONE_LIST = Object.values(DTF_PRINT_ZONES);

function sortMasterOptions(
  cuts: CustomizerCutOption[],
  colors: CustomizerColorOption[],
  sizes: CustomizerSizeOption[],
) {
  const orderedCuts = [...cuts].sort((a, b) => (a.silhouette === 'oversize' ? -1 : b.silhouette === 'oversize' ? 1 : 0));
  const orderedSizes = [...sizes].sort((a, b) => {
    const ia = SIZE_ORDER.indexOf(a.label.toUpperCase());
    const ib = SIZE_ORDER.indexOf(b.label.toUpperCase());
    return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
  });
  const orderedColors = [...colors].sort((a, b) =>
    a.name.toLowerCase().includes('negro') ? -1 : b.name.toLowerCase().includes('negro') ? 1 : 0,
  );
  return { cuts: orderedCuts, colors: orderedColors, sizes: orderedSizes };
}

export default function CustomizerPage() {
  const [cuts, setCuts] = useState<CustomizerCutOption[]>(FALLBACK_CUSTOMIZER_CUTS);
  const [colors, setColors] = useState<CustomizerColorOption[]>(FALLBACK_CUSTOMIZER_COLORS);
  const [sizes, setSizes] = useState<CustomizerSizeOption[]>(FALLBACK_CUSTOMIZER_SIZES);
  const [zones, setZones] = useState<DtfZoneSpec[]>(DEFAULT_ZONE_LIST);

  const [selectedCutId, setSelectedCutId] = useState<string>(FALLBACK_CUSTOMIZER_CUTS[0].id);
  const [selectedColorId, setSelectedColorId] = useState<string>(FALLBACK_CUSTOMIZER_COLORS[0].id);
  const [selectedSizeId, setSelectedSizeId] = useState<string>(
    (FALLBACK_CUSTOMIZER_SIZES.find((s) => s.label === 'L') || FALLBACK_CUSTOMIZER_SIZES[0]).id,
  );

  const [zoneId, setZoneId] = useState<DtfZoneId>('chest_a4');
  const [side, setSide] = useState<DtfSide>('front');
  const [showGuides, setShowGuides] = useState<boolean>(false);
  const [quantity, setQuantity] = useState<number>(1);
  const [artwork, setArtwork] = useState<DtfArtworkAsset | null>(PRESET_DTF_ARTWORKS[0]);
  const [placement, setPlacement] = useState<DtfPlacementState>(() => getDefaultPlacementForZone('chest_a4'));
  const [requestColorOpen, setRequestColorOpen] = useState<boolean>(false);
  const [sizeGuideOpen, setSizeGuideOpen] = useState<boolean>(false);

  useEffect(() => {
    let cancelled = false;
    async function loadMasterOptions() {
      try {
        const params = await masterDataApi.getPublicMasterData();
        if (cancelled) return;
        const rawCuts = params.cuts?.length
          ? params.cuts.map(inferCutConfig).filter((cut: CustomizerCutOption) => cut.silhouette !== 'hoodie')
          : FALLBACK_CUSTOMIZER_CUTS;
        const rawColors = params.colors?.length ? params.colors : FALLBACK_CUSTOMIZER_COLORS;
        const rawSizes = params.sizes?.length ? params.sizes : FALLBACK_CUSTOMIZER_SIZES;
        const liveZones = params.printZones?.length ? mapBackendPrintZonesToSpecs(params.printZones) : DEFAULT_ZONE_LIST;

        const sorted = sortMasterOptions(rawCuts.length ? rawCuts : FALLBACK_CUSTOMIZER_CUTS, rawColors, rawSizes);

        setCuts(sorted.cuts);
        setSelectedCutId((prev) => {
          const prevCut = cuts.find((c) => c.id === prev);
          const matched = prevCut ? sorted.cuts.find((c) => c.silhouette === prevCut.silhouette) : null;
          return matched?.id || sorted.cuts[0].id;
        });

        setColors(sorted.colors);
        setSelectedColorId((prev) => {
          const prevCol = colors.find((c) => c.id === prev);
          const matched = prevCol ? sorted.colors.find((c) => c.name === prevCol.name) : null;
          return matched?.id || sorted.colors[0].id;
        });

        setSizes(sorted.sizes);
        setSelectedSizeId((prev) => {
          const prevSize = sizes.find((s) => s.id === prev);
          const matched = prevSize ? sorted.sizes.find((s) => s.label === prevSize.label) : null;
          return matched?.id || (sorted.sizes.find((s) => s.label === 'L') || sorted.sizes[0]).id;
        });

        setZones(liveZones);
        setZoneId((prev) => (liveZones.some((z) => z.id === prev) ? prev : liveZones[0].id));
      } catch {
        // Conserva configuración base local si el servidor no responde
      }
    }
    loadMasterOptions();
    return () => {
      cancelled = true;
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const selectedCut = cuts.find((c) => c.id === selectedCutId) || cuts[0];
  const selectedColor = colors.find((c) => c.id === selectedColorId) || colors[0];
  const selectedSize = sizes.find((s) => s.id === selectedSizeId) || sizes[0];
  const activeZone = zones.find((z) => z.id === zoneId) || zones[0] || DTF_PRINT_ZONES.chest_a4;

  const handleSelectZone = (nextZoneId: DtfZoneId) => {
    const nextZone = zones.find((z) => z.id === nextZoneId) || activeZone;
    setZoneId(nextZoneId);
    setSide(nextZone.side);
    setPlacement(getDefaultPlacementForZone(nextZone));
  };

  const handleChangePlacement = (next: DtfPlacementState) => {
    setPlacement(clampPlacementToZone(activeZone, next));
  };

  return (
    <div className="min-h-screen bg-white text-[#121212] font-sans selection:bg-neutral-900 selection:text-white flex flex-col justify-between">
      <div className="bg-[#121212] text-white border-b border-[#C9A45C]/35 text-[10px] sm:text-[11px] tracking-[0.08em] sm:tracking-[0.15em] uppercase text-center py-2.5 px-4 font-semibold flex items-center justify-center gap-2">
        <Sparkles className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
        <span>Estampado DTF a Medida • Tu Propio Diseño • Algodón Reactivo AMIAS</span>
      </div>

      <Header />

      <main className="max-w-[1440px] mx-auto px-6 lg:px-12 py-10 flex-1 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <DtfSvgGarmentCanvas
            cut={selectedCut}
            color={selectedColor}
            sizeLabel={selectedSize.label}
            side={side}
            zone={activeZone}
            artwork={artwork}
            placement={placement}
            showGuides={showGuides}
            onToggleSide={setSide}
            onToggleGuides={() => setShowGuides((prev) => !prev)}
            onChangePlacement={handleChangePlacement}
            onResetPlacement={() => setPlacement(getDefaultPlacementForZone(activeZone))}
          />

          <DtfCustomizerControlsPanel
            cuts={cuts}
            colors={colors}
            sizes={sizes}
            zones={zones}
            selectedCut={selectedCut}
            selectedColor={selectedColor}
            selectedSize={selectedSize}
            zoneId={zoneId}
            placement={placement}
            quantity={quantity}
            artwork={artwork}
            onSelectCut={setSelectedCutId}
            onSelectColor={setSelectedColorId}
            onSelectSize={setSelectedSizeId}
            onSelectZone={handleSelectZone}
            onSelectArtwork={setArtwork}
            onChangePlacement={handleChangePlacement}
            onChangeQuantity={setQuantity}
            onRequestColor={() => setRequestColorOpen(true)}
            onOpenSizeGuide={() => setSizeGuideOpen(true)}
          />
        </div>
      </main>

      <ProductRequestModal
        open={requestColorOpen}
        defaultCategory="COLOR"
        allowedCategories={['MODEL', 'COLOR']}
        onClose={() => setRequestColorOpen(false)}
      />
      <SizeGuideDrawer
        open={sizeGuideOpen}
        initialCutName={selectedCut.name}
        onClose={() => setSizeGuideOpen(false)}
      />

      <footer className="border-t border-[#e8e8e8] bg-[#fbfbfb] py-6 text-center text-[11px] text-neutral-400">
        © 2026 AMIAS Textile Studio. Todos los derechos reservados. Lima, Perú.
      </footer>
    </div>
  );
}
