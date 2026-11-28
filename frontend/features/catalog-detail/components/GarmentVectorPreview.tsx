import React from 'react';

interface GarmentVectorPreviewProps {
  selectedColor: { name: string; hex: string };
}

export const GarmentVectorPreview: React.FC<GarmentVectorPreviewProps> = ({
  selectedColor,
}) => {
  return (
    <div className="w-full aspect-[4/5] max-h-[520px] rounded-2xl bg-[#141414] border border-white/10 flex flex-col items-center justify-center p-6">
      <div className="relative w-64 h-72 sm:w-72 sm:h-80 flex items-center justify-center">
        <svg
          viewBox="0 0 240 240"
          className="w-full h-full drop-shadow-2xl transition-colors duration-300"
          fill="none"
        >
          <path
            d="M 88 28 Q 120 36 152 28 C 144 48, 96 48, 88 28 Z"
            fill={selectedColor.hex === '#f4f4f5' ? '#d4d4d8' : '#09090b'}
            stroke={selectedColor.hex === '#f4f4f5' ? '#a1a1aa' : '#3f3f46'}
            strokeWidth="2"
          />
          <path
            d="M 88 28 C 96 48, 144 48, 152 28 L 184 36 L 222 76 L 196 112 L 176 96 L 176 210 Q 120 214 64 210 L 64 96 L 44 112 L 18 76 L 56 36 Z"
            fill={selectedColor.hex}
            stroke={selectedColor.hex === '#f4f4f5' ? '#d4d4d8' : '#3f3f46'}
            strokeWidth="3"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          <path
            d="M 82 30 C 92 55, 148 55, 158 30"
            stroke={selectedColor.hex === '#f4f4f5' ? '#a1a1aa' : '#27272a'}
            strokeWidth="2"
            strokeDasharray="3 2"
            fill="none"
          />
        </svg>
      </div>
    </div>
  );
};
