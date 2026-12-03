'use client';

import React, { useEffect, useState } from 'react';
import { Snowflake } from 'lucide-react';
import { CHRISTMAS_DECOR_ENABLED } from '../../lib/config/seasonal-theme';

const SNOW_STORAGE_KEY = 'amias_snow_paused';

export const ChristmasSnowToggle: React.FC = () => {
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (!CHRISTMAS_DECOR_ENABLED || typeof window === 'undefined') return;
    try {
      const saved = window.localStorage.getItem(SNOW_STORAGE_KEY) === 'true';
      setPaused(saved);
      document.documentElement.dataset.snowPaused = saved ? 'true' : 'false';
    } catch {
      // Ignorar si localStorage no está disponible
    }
  }, []);

  if (!CHRISTMAS_DECOR_ENABLED) return null;

  const handleToggle = () => {
    const next = !paused;
    setPaused(next);
    if (typeof document !== 'undefined') {
      document.documentElement.dataset.snowPaused = next ? 'true' : 'false';
    }
    try {
      window.localStorage.setItem(SNOW_STORAGE_KEY, String(next));
    } catch {
      // Ignorar si localStorage no está disponible
    }
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-pressed={paused}
      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-[#e5e5e5] bg-white hover:border-[#C9A45C] text-[10px] font-medium text-neutral-500 hover:text-[#121212] transition cursor-pointer"
    >
      <Snowflake className={`w-3 h-3 ${paused ? 'text-neutral-400' : 'text-[#9A7634]'}`} />
      <span>{paused ? 'Activar nieve' : 'Pausar nieve'}</span>
    </button>
  );
};
