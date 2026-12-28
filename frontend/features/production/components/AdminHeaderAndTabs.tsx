'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Scissors, RefreshCw, ShieldCheck, Sparkles, LogOut, Calendar, Package, Layers, Users, ChevronDown, Lock, Inbox, KeyRound, Truck, SlidersHorizontal, Wallet } from 'lucide-react';
import { AUTH_CHANGE_EVENT } from '../../../lib/auth/session';

export type AdminTabKey = 'events' | 'catalog' | 'production' | 'stock' | 'finance' | 'attributes' | 'users' | 'requests' | 'deliveries';

interface AdminHeaderAndTabsProps {
  activeTab: AdminTabKey;
  userRole?: string;
  eventsCount: number;
  productsCount: number;
  queueCount: number;
  pendingRequestsCount?: number;
  onSelectTab: (tab: AdminTabKey) => void;
  onRefreshAll: () => void;
  onOpenCredentials?: () => void;
  onOpenTwoFactor?: () => void;
  onLogout: () => void;
  onLogoClick: () => void;
}

export const AdminHeaderAndTabs: React.FC<AdminHeaderAndTabsProps> = ({
  activeTab,
  userRole = 'ADMIN',
  eventsCount,
  productsCount,
  queueCount,
  pendingRequestsCount = 0,
  onSelectTab,
  onRefreshAll,
  onOpenCredentials,
  onOpenTwoFactor,
  onLogout,
  onLogoClick,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const isAdminManager = userRole === 'ADMIN';
  const [userEmail, setUserEmail] = useState('taller@amias.com');

  useEffect(() => {
    const syncEmail = () => {
      if (typeof window !== 'undefined') {
        setUserEmail(localStorage.getItem('user_email') || 'taller@amias.com');
      }
    };
    syncEmail();
    window.addEventListener(AUTH_CHANGE_EVENT, syncEmail);
    return () => window.removeEventListener(AUTH_CHANGE_EVENT, syncEmail);
  }, []);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  return (
    <>
      <div className="bg-[#121212] text-white text-[9.5px] sm:text-[11px] tracking-[0.06em] sm:tracking-[0.15em] uppercase text-center py-2 sm:py-2.5 px-3 sm:px-4 font-semibold flex items-center justify-center gap-1.5 sm:gap-2 border-b border-neutral-800">
        <Sparkles className="w-3.5 h-3.5 text-amber-300 shrink-0" />
        <span>CONSOLA OPERATIVA TALLER AMIAS • GESTIÓN DE PRODUCCIÓN &amp; CONCIERTOS</span>
      </div>

      <header className="border-b border-[#e8e8e8] bg-white sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 h-16 sm:h-20 flex items-center justify-between gap-3 sm:gap-4">
          <button onClick={onLogoClick} className="text-left cursor-pointer shrink-0">
            <span className="text-xl sm:text-2xl font-extrabold tracking-[-0.04em] uppercase block leading-none text-[#121212]">
              AMIAS
            </span>
            <span className="text-[9px] sm:text-[10px] tracking-[0.2em] sm:tracking-[0.25em] text-neutral-400 uppercase font-sans mt-1 block">
              Textile Studio Lima
            </span>
          </button>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onRefreshAll}
              title="Actualizar datos del taller"
              className="w-9 h-9 rounded-full border border-[#e5e5e5] hover:border-[#121212] bg-white text-neutral-600 hover:text-[#121212] inline-flex items-center justify-center transition cursor-pointer"
              aria-label="Actualizar"
            >
              <RefreshCw className="w-4 h-4" />
            </button>

            <div ref={menuRef} className="relative">
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                className="relative h-9 pl-2.5 pr-3 rounded-full border border-[#d4d4d4] hover:border-[#121212] bg-white inline-flex items-center gap-2 text-xs font-semibold text-[#121212] transition cursor-pointer"
              >
                {isAdminManager && pendingRequestsCount > 0 && (
                  <span
                    title={`${pendingRequestsCount} solicitud${pendingRequestsCount === 1 ? '' : 'es'} pendiente${pendingRequestsCount === 1 ? '' : 's'}`}
                    className="absolute -top-1.5 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-red-600 text-white text-[10px] font-mono font-bold flex items-center justify-center ring-2 ring-white"
                  >
                    {pendingRequestsCount > 99 ? '99+' : pendingRequestsCount}
                  </span>
                )}
                <span className="w-5 h-5 rounded-full bg-[#121212] text-[#E6C987] flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-3 h-3" />
                </span>
                <span className="uppercase tracking-wider text-[11px] font-bold">
                  {userRole || 'ADMIN'}
                </span>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-neutral-500 transition-transform ${
                    menuOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {menuOpen && (
                <div className="absolute right-0 mt-2 w-60 max-w-[calc(100vw-2rem)] bg-white border border-[#d4d4d4] rounded-2xl shadow-xl z-50 overflow-hidden py-1.5">
                  <div className="px-4 py-2.5 border-b border-[#efefef]">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-400 block">
                      Sesión activa · {userRole}
                    </span>
                    <span className="text-xs font-semibold text-[#121212] truncate block">
                      {userEmail}
                    </span>
                  </div>

                  {isAdminManager && (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false);
                          onSelectTab('requests');
                        }}
                        className={`w-full px-4 py-2.5 text-left text-xs font-medium flex items-center justify-between gap-2 transition cursor-pointer ${
                          activeTab === 'requests'
                            ? 'bg-[#fafafa] text-[#9A7634] font-semibold'
                            : 'text-[#121212] hover:bg-[#fafafa]'
                        }`}
                      >
                        <span className="flex items-center gap-2.5">
                          <Inbox className="w-4 h-4 text-[#9A7634]" />
                          <span>Solicitudes de Clientes</span>
                        </span>
                        {pendingRequestsCount > 0 && (
                          <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-red-600 text-white text-[10px] font-mono font-bold inline-flex items-center justify-center">
                            {pendingRequestsCount}
                          </span>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false);
                          onSelectTab('users');
                        }}
                        className={`w-full px-4 py-2.5 text-left text-xs font-medium flex items-center gap-2.5 transition cursor-pointer ${
                          activeTab === 'users'
                            ? 'bg-[#fafafa] text-[#9A7634] font-semibold'
                            : 'text-[#121212] hover:bg-[#fafafa]'
                        }`}
                      >
                        <Users className="w-4 h-4 text-[#9A7634]" />
                        <span>Equipo y Roles</span>
                      </button>
                    </>
                  )}

                  {onOpenCredentials && (
                    <button type="button" onClick={() => { setMenuOpen(false); onOpenCredentials(); }} className="w-full px-4 py-2.5 text-left text-xs font-medium text-[#121212] hover:bg-[#fafafa] flex items-center gap-2.5 transition cursor-pointer">
                      <KeyRound className="w-4 h-4 text-[#737373]" />
                      <span>Cuenta, Teléfono y Clave</span>
                    </button>
                  )}

                  {onOpenTwoFactor && (
                    <button type="button" onClick={() => { setMenuOpen(false); onOpenTwoFactor(); }} className="w-full px-4 py-2.5 text-left text-xs font-medium text-[#121212] hover:bg-[#fafafa] flex items-center gap-2.5 transition cursor-pointer">
                      <Lock className="w-4 h-4 text-[#737373]" />
                      <span>Seguridad 2FA</span>
                    </button>
                  )}

                  <div className="my-1 border-t border-[#efefef]" />

                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onLogout();
                    }}
                    className="w-full px-4 py-2.5 text-left text-xs font-medium text-red-700 hover:bg-red-50 flex items-center gap-2.5 transition cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Cerrar sesión</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 pt-5 sm:pt-8 w-full min-w-0">
        <div className="border-b border-[#e8e8e8] pb-4">
          <div className="flex items-center gap-1.5 overflow-x-auto lg:overflow-visible [scrollbar-width:none] [&::-webkit-scrollbar]:hidden text-xs uppercase tracking-wider font-bold p-1.5 bg-neutral-100 rounded-2xl border border-[#e8e8e8] w-full">
            {isAdminManager && (
              <>
                <button
                  onClick={() => onSelectTab('events')}
                  className={`lg:flex-1 justify-center px-3.5 py-2.5 rounded-xl transition-colors flex items-center gap-2 cursor-pointer whitespace-nowrap ${
                    activeTab === 'events'
                      ? 'bg-[#121212] text-white shadow-sm'
                      : 'text-neutral-600 hover:text-neutral-950 hover:bg-white/60'
                  }`}
                >
                  <Calendar className="w-4 h-4 shrink-0" />
                  <span>Eventos</span>
                  <span className="px-2 py-0.5 bg-white text-black text-[10px] font-mono font-bold rounded-full">
                    {eventsCount}
                  </span>
                </button>

                <button
                  onClick={() => onSelectTab('catalog')}
                  className={`lg:flex-1 justify-center px-3.5 py-2.5 rounded-xl transition-colors flex items-center gap-2 cursor-pointer whitespace-nowrap ${
                    activeTab === 'catalog'
                      ? 'bg-[#121212] text-white shadow-sm'
                      : 'text-neutral-600 hover:text-neutral-950 hover:bg-white/60'
                  }`}
                >
                  <Package className="w-4 h-4 shrink-0" />
                  <span>Catálogo</span>
                  <span className="px-2 py-0.5 bg-white text-black text-[10px] font-mono font-bold rounded-full">
                    {productsCount}
                  </span>
                </button>
              </>
            )}

            <button
              onClick={() => onSelectTab('production')}
              className={`lg:flex-1 justify-center px-3.5 py-2.5 rounded-xl transition-colors flex items-center gap-2 cursor-pointer whitespace-nowrap ${
                activeTab === 'production'
                  ? 'bg-[#121212] text-white shadow-sm'
                  : 'text-neutral-600 hover:text-neutral-950 hover:bg-white/60'
              }`}
            >
              <Scissors className="w-4 h-4 shrink-0" />
              <span>Producción &amp; Ventas</span>
              <span className="px-2 py-0.5 bg-white text-black text-[10px] font-mono font-bold rounded-full">
                {queueCount}
              </span>
            </button>

            <button
              onClick={() => onSelectTab('stock')}
              className={`lg:flex-1 justify-center px-3.5 py-2.5 rounded-xl transition-colors flex items-center gap-2 cursor-pointer whitespace-nowrap ${
                activeTab === 'stock'
                  ? 'bg-[#121212] text-white shadow-sm'
                  : 'text-neutral-600 hover:text-neutral-950 hover:bg-white/60'
              }`}
            >
              <Layers className="w-4 h-4 shrink-0" />
              <span>Almacén</span>
            </button>

            {isAdminManager && (
              <button
                onClick={() => onSelectTab('finance')}
                className={`lg:flex-1 justify-center px-3.5 py-2.5 rounded-xl transition-colors flex items-center gap-2 cursor-pointer whitespace-nowrap ${
                  activeTab === 'finance'
                    ? 'bg-[#121212] text-white shadow-sm'
                    : 'text-neutral-600 hover:text-neutral-950 hover:bg-white/60'
                }`}
              >
                <Wallet className="w-4 h-4 shrink-0" />
                <span>Finanzas</span>
              </button>
            )}

            <button
              onClick={() => onSelectTab('deliveries')}
              className={`lg:flex-1 justify-center px-3.5 py-2.5 rounded-xl transition-colors flex items-center gap-2 cursor-pointer whitespace-nowrap ${
                activeTab === 'deliveries' ? 'bg-[#121212] text-white shadow-sm' : 'text-neutral-600 hover:text-neutral-950 hover:bg-white/60'
              }`}
            >
              <Truck className="w-4 h-4 shrink-0" />
              <span>Entregas</span>
            </button>

            {isAdminManager && (
              <button
                onClick={() => onSelectTab('attributes')}
                className={`lg:flex-1 justify-center px-3.5 py-2.5 rounded-xl transition-colors flex items-center gap-2 cursor-pointer whitespace-nowrap ${
                  activeTab === 'attributes' ? 'bg-[#121212] text-white shadow-sm' : 'text-neutral-600 hover:text-neutral-950 hover:bg-white/60'
                }`}
              >
                <SlidersHorizontal className="w-4 h-4 shrink-0" />
                <span>Parámetros Textiles</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </>
  );
};
