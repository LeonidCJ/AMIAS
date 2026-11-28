'use client';

import React from 'react';
import { ShoppingBag, Ruler, User, MapPin } from 'lucide-react';
import { ProfileTabKey, UserProfileData } from '../types/profile.types';
import { resolveHeaderDisplayAlias } from '../../../lib/auth/session';

export interface ProfileSidebarNavProps {
  profile: UserProfileData;
  activeTab: ProfileTabKey;
  activeOrdersCount: number;
  onSelectTab: (tab: ProfileTabKey) => void;
}

function getInitials(name: string | null): string {
  if (!name) return 'US';
  const parts = name.trim().split(' ');
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return name.substring(0, 2).toUpperCase();
}

export const ProfileSidebarNav: React.FC<ProfileSidebarNavProps> = ({
  profile,
  activeTab,
  activeOrdersCount,
  onSelectTab,
}) => {
  return (
    <aside className="lg:col-span-3 space-y-4">
      <div className="p-5 border border-[#e8e8e8] bg-[#fbfbfb] rounded-2xl space-y-2 shadow-sm">
        <span className="text-[10px] font-mono uppercase text-neutral-400 block font-bold">
          CLIENTE AUTENTICADO
        </span>
        <div className="flex items-center gap-2">
          <span className="w-7 h-7 rounded-full bg-[#121212] text-[#E6C987] flex items-center justify-center text-[10px] font-bold font-mono shrink-0">
            {getInitials(profile.customerName || profile.alias || '')}
          </span>
          <div className="min-w-0">
            <strong className="text-sm font-bold text-neutral-900 block truncate">
              {resolveHeaderDisplayAlias(profile.alias, profile.customerName)}
            </strong>
            {profile.customerName && (
              <span className="text-[11px] text-neutral-500 block truncate">
                {profile.customerName}
              </span>
            )}
          </div>
        </div>
        <span className="text-xs text-neutral-500 block font-mono">{profile.email}</span>
        {profile.customerPhone && (
          <span className="text-[11px] font-mono text-neutral-400 block">
            {profile.customerPhone}
          </span>
        )}
      </div>

      <nav className="border border-[#e8e8e8] rounded-2xl overflow-hidden divide-y divide-[#f0f0f0] text-xs uppercase tracking-wider font-semibold bg-white">
        <button
          onClick={() => onSelectTab('orders')}
          className={`w-full p-4 text-left flex items-center justify-between transition cursor-pointer ${
            activeTab === 'orders'
              ? 'text-[#121212] bg-neutral-100 font-bold border-l-4 border-[#121212]'
              : 'text-neutral-600 hover:text-neutral-950'
          }`}
        >
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-4 h-4" />
            <span>1. Pedidos en Confección</span>
          </div>
          <span className="text-[10px] bg-[#121212] text-white px-2 py-0.5 rounded font-mono">
            {activeOrdersCount}
          </span>
        </button>

        <button
          onClick={() => onSelectTab('sizing')}
          className={`w-full p-4 text-left flex items-center justify-between transition cursor-pointer ${
            activeTab === 'sizing'
              ? 'text-[#121212] bg-neutral-100 font-bold border-l-4 border-[#121212]'
              : 'text-neutral-600 hover:text-neutral-950'
          }`}
        >
          <div className="flex items-center gap-2">
            <Ruler className="w-4 h-4" />
            <span>2. Tallas &amp; Patronaje</span>
          </div>
        </button>

        <button
          onClick={() => onSelectTab('personal')}
          className={`w-full p-4 text-left flex items-center justify-between transition cursor-pointer ${
            activeTab === 'personal'
              ? 'text-[#121212] bg-neutral-100 font-bold border-l-4 border-[#121212]'
              : 'text-neutral-600 hover:text-neutral-950'
          }`}
        >
          <div className="flex items-center gap-2">
            <User className="w-4 h-4" />
            <span>3. Datos Personales</span>
          </div>
        </button>

        <button
          onClick={() => onSelectTab('address')}
          className={`w-full p-4 text-left flex items-center justify-between transition cursor-pointer ${
            activeTab === 'address'
              ? 'text-[#121212] bg-neutral-100 font-bold border-l-4 border-[#121212]'
              : 'text-neutral-600 hover:text-neutral-950'
          }`}
        >
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4" />
            <span>4. Dirección de Despacho</span>
          </div>
        </button>
      </nav>
    </aside>
  );
};
