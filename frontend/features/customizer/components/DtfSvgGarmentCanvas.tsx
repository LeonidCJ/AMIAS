'use client';

import React, { useId, useRef, useState } from 'react';
import { Eye, EyeOff, RotateCcw, Download } from 'lucide-react';
import {
  ChristmasCardCornerHolly,
  ChristmasSnowOverlay,
} from '../../../components/holiday/ChristmasDecor';
import {
  CustomizerColorOption,
  CustomizerCutOption,
  DtfArtworkAsset,
  DtfPlacementState,
  DtfSide,
  DtfZoneSpec,
  downloadSvgElementMockup,
  getGarmentSvgBodyPath,
  isHexColorLight,
} from '../types/customizer.types';

export interface DtfSvgGarmentCanvasProps {
  cut: CustomizerCutOption;
  color: CustomizerColorOption;
  sizeLabel: string;
  side: DtfSide;
  zone: DtfZoneSpec;
  artwork: DtfArtworkAsset | null;
  placement: DtfPlacementState;
  showGuides: boolean;
  onToggleSide: (side: DtfSide) => void;
  onToggleGuides: () => void;
  onChangePlacement: (next: DtfPlacementState) => void;
  onResetPlacement: () => void;
}

export const DtfSvgGarmentCanvas: React.FC<DtfSvgGarmentCanvasProps> = ({
  cut, color, sizeLabel, side, zone, artwork, placement, showGuides,
  onToggleSide, onToggleGuides, onChangePlacement, onResetPlacement,
}) => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const clipId = useId().replace(/:/g, '');
  const [dragging, setDragging] = useState(false);
  const dragOriginRef = useRef<{ pointerX: number; pointerY: number; startX: number; startY: number } | null>(null);

  const isLight = isHexColorLight(color.hexCode);
  const strokeMain = isLight ? '#cbd5e1' : '#3f3f46';
  const strokeSeam = isLight ? '#94a3b8' : '#52525b';
  const collarFill = isLight ? '#e2e8f0' : '#09090b';
  const guideColor = isLight ? '#121212' : '#93c5fd';

  const toSvgCoords = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return { x: clientX, y: clientY };
    const ctm = svg.getScreenCTM();
    if (!ctm) return { x: clientX, y: clientY };
    const pt = svg.createSVGPoint();
    pt.x = clientX;
    pt.y = clientY;
    const mapped = pt.matrixTransform(ctm.inverse());
    return { x: mapped.x, y: mapped.y };
  };

  const handlePointerDown = (e: React.PointerEvent<SVGGElement>) => {
    if (!artwork || zone.side !== side) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const coords = toSvgCoords(e.clientX, e.clientY);
    dragOriginRef.current = { pointerX: coords.x, pointerY: coords.y, startX: placement.x, startY: placement.y };
    setDragging(true);
  };

  const handlePointerMove = (e: React.PointerEvent<SVGGElement>) => {
    if (!dragging || !dragOriginRef.current) return;
    const coords = toSvgCoords(e.clientX, e.clientY);
    onChangePlacement({
      ...placement,
      x: dragOriginRef.current.startX + (coords.x - dragOriginRef.current.pointerX),
      y: dragOriginRef.current.startY + (coords.y - dragOriginRef.current.pointerY),
    });
  };

  const handlePointerUp = (e: React.PointerEvent<SVGGElement>) => {
    if (!dragging) return;
    e.currentTarget.releasePointerCapture(e.pointerId);
    dragOriginRef.current = null;
    setDragging(false);
  };

  const artWidth = Math.round(zone.box.width * placement.scale);
  const artHeight = artwork && artwork.widthPx > 0 ? Math.round(artWidth * (artwork.heightPx / artwork.widthPx)) : artWidth;
  const sideMatchesZone = zone.side === side;
  const invertMinimalOnLight = artwork?.isPreset && artwork.name === 'Monograma Minimal.svg' && isLight;
  const showOverlayGuides = showGuides || dragging;

  return (
    <div className="lg:col-span-6 relative bg-[#f7f7f7] border border-[#e8e8e8] rounded-3xl p-4 sm:p-8 flex flex-col justify-between space-y-5 sm:space-y-6">
      <ChristmasCardCornerHolly position="top-left" />
      <ChristmasCardCornerHolly position="top-right" />
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e8e8e8] pb-3.5">
        <div className="inline-flex items-center bg-white border border-[#e8e8e8] p-1 rounded-full">
          <button
            type="button"
            onClick={() => onToggleSide('front')}
            className={`px-3.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider transition cursor-pointer ${
              side === 'front' ? 'bg-[#121212] text-white' : 'text-neutral-500 hover:text-[#121212]'
            }`}
          >
            Frente
          </button>
          <button
            type="button"
            onClick={() => onToggleSide('back')}
            className={`px-3.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider transition cursor-pointer ${
              side === 'back' ? 'bg-[#121212] text-white' : 'text-neutral-500 hover:text-[#121212]'
            }`}
          >
            Espalda
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onToggleGuides}
            title="Mostrar u ocultar guías DTF"
            className={`p-2 rounded-xl border transition cursor-pointer ${
              showGuides ? 'bg-[#121212] text-white border-[#121212]' : 'bg-white text-neutral-600 border-[#e8e8e8] hover:border-neutral-400'
            }`}
          >
            {showGuides ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={onResetPlacement}
            title="Centrar diseño"
            className="p-2 rounded-xl bg-white text-neutral-600 border border-[#e8e8e8] hover:border-neutral-400 transition cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => downloadSvgElementMockup(svgRef.current, `amias-${cut.silhouette}-${sizeLabel.toLowerCase()}.svg`)}
            title="Descargar vista SVG"
            className="p-2 rounded-xl bg-white text-neutral-600 border border-[#e8e8e8] hover:border-neutral-400 transition cursor-pointer"
          >
            <Download className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="relative flex-1 flex flex-col items-center justify-center py-2 overflow-hidden rounded-2xl">
        <ChristmasSnowOverlay density="light" />
        <svg
          ref={svgRef}
          viewBox="0 0 240 240"
          className="w-64 h-64 sm:w-80 sm:h-80 drop-shadow-md select-none transition-colors duration-300"
          role="img"
          aria-label={`Prenda ${cut.name} vista ${side === 'front' ? 'frontal' : 'espalda'}`}
        >
          <defs>
            <clipPath id={`dtf-clip-${clipId}`}>
              <rect x={zone.box.x} y={zone.box.y} width={zone.box.width} height={zone.box.height} rx={3} />
            </clipPath>
          </defs>

          {cut.silhouette === 'hoodie' && (
            <path d="M 80 32 C 84 8, 156 8, 160 32 C 150 48, 90 48, 80 32 Z" fill={color.hexCode} stroke={strokeMain} strokeWidth="2.5" />
          )}
          <path
            d={side === 'front' ? 'M 85 28 Q 120 35 155 28 C 145 50, 95 50, 85 28 Z' : 'M 85 28 Q 120 28 155 28 Q 120 48 85 28 Z'}
            fill={collarFill}
            stroke={strokeMain}
            strokeWidth="2"
          />

          <path d={getGarmentSvgBodyPath(cut.silhouette, side)} fill={color.hexCode} stroke={strokeMain} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />

          <path
            d={side === 'front' ? 'M 82 30 C 92 55, 148 55, 158 30' : 'M 82 29 Q 120 42 158 29'}
            stroke={strokeSeam}
            strokeWidth="2"
            strokeDasharray="3 2"
            fill="none"
          />
          <path d="M 22 72 L 48 107 M 218 72 L 192 107 M 65 203 Q 120 207 175 203" stroke={strokeSeam} strokeWidth="1.5" strokeDasharray="3 2" fill="none" />
          {cut.silhouette === 'hoodie' && side === 'front' && (
            <path d="M 84 156 L 156 156 L 166 202 L 74 202 Z" fill="none" stroke={strokeSeam} strokeWidth="1.5" strokeDasharray="3 2" />
          )}

          {sideMatchesZone && (
            <>
              {showOverlayGuides && (
                <rect
                  x={zone.box.x}
                  y={zone.box.y}
                  width={zone.box.width}
                  height={zone.box.height}
                  rx={3}
                  fill="none"
                  stroke={guideColor}
                  strokeWidth="1"
                  strokeDasharray="3 3"
                  opacity="0.75"
                  pointerEvents="none"
                />
              )}
              <g clipPath={`url(#dtf-clip-${clipId})`}>
                {artwork && (
                  <g
                    transform={`translate(${placement.x}, ${placement.y}) rotate(${placement.rotation})`}
                    onPointerDown={handlePointerDown}
                    onPointerMove={handlePointerMove}
                    onPointerUp={handlePointerUp}
                    style={{
                      cursor: dragging ? 'grabbing' : 'grab',
                      filter: invertMinimalOnLight ? 'invert(0.85)' : undefined,
                    }}
                  >
                    <image
                      href={artwork.src}
                      x={-artWidth / 2}
                      y={-artHeight / 2}
                      width={artWidth}
                      height={artHeight}
                      preserveAspectRatio="xMidYMid meet"
                    />
                  </g>
                )}
              </g>
            </>
          )}
        </svg>

        <p
          aria-hidden={sideMatchesZone}
          className={`mt-2 h-5 text-xs font-medium text-neutral-500 text-center transition-opacity duration-150 ${
            sideMatchesZone ? 'opacity-0 pointer-events-none select-none' : 'opacity-100'
          }`}
        >
          El diseño actual está en la vista <strong>{zone.side === 'front' ? 'Frente' : 'Espalda'}</strong>.
        </p>
      </div>

      <div className="pt-3 border-t border-[#e8e8e8] flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono uppercase tracking-wider text-neutral-500">
        <span>{cut.silhouette === 'oversize' ? 'Boxy Oversize' : 'Regular Fit'} • {cut.grammageGsm}g</span>
        <span>{color.name} • Talla {sizeLabel}</span>
      </div>
    </div>
  );
};
