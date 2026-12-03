'use client';

import React, { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { LogOut, LogIn, Menu, X, ShoppingBag, Snowflake } from 'lucide-react';
import { AUTH_CHANGE_EVENT, logout, resolveHeaderDisplayAlias } from '../../lib/auth/session';
import { NotificationsBell } from './NotificationsBell';
import { useCart } from '../../features/cart/context/CartContext';
import { CHRISTMAS_DECOR_ENABLED } from '../../lib/config/seasonal-theme';

const NAV_ITEMS = [
  { href: '/', label: 'Inicio' },
  { href: '/catalog', label: 'Catálogo' },
  { href: '/custom', label: 'Personalizados' },
  { href: '/about', label: 'Nosotros' },
];

export const Header: React.FC = () => {
  const router = useRouter();
  const pathname = usePathname();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userName, setUserName] = useState<string | null>(null);
  const [userAlias, setUserAlias] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { totalItems, openDrawer } = useCart();

  useEffect(() => {
    const syncHeaderUser = () => {
      setMobileOpen(false);
      const token = localStorage.getItem('access_token');
      const role = localStorage.getItem('user_role');
      const savedName = localStorage.getItem('user_name');
      const savedAlias = localStorage.getItem('user_alias');

      if (token && role === 'CLIENT') {
        setIsLoggedIn(true);
        setUserName(savedName || 'Mi Cuenta');
        setUserAlias(savedAlias || '');
      } else {
        setIsLoggedIn(false);
        setUserName(null);
        setUserAlias(null);
      }
    };

    syncHeaderUser();
    window.addEventListener(AUTH_CHANGE_EVENT, syncHeaderUser);
    return () => window.removeEventListener(AUTH_CHANGE_EVENT, syncHeaderUser);
  }, [pathname]);

  const isNavActive = (href: string) =>
    href === '/catalog'
      ? pathname === '/catalog' || Boolean(pathname?.startsWith('/catalog/'))
      : pathname === href;

  const navigateTo = (href: string) => {
    setMobileOpen(false);
    router.push(href);
  };

  const handleLogout = () => {
    logout();
    setIsLoggedIn(false);
    setUserName(null);
    router.replace('/login');
  };

  // Compute initials dynamically e.g. "Juan Perez" -> "JP"
  const getInitials = (name: string | null) => {
    if (!name) return 'US';
    const parts = name.trim().split(' ');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  };

  const isLoginRoute = pathname === '/login';

  return (
    <header className="border-b border-[#e8e8e8] bg-white sticky top-0 z-40 font-sans">
      <div
        className={`max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12 h-16 sm:h-20 flex items-center gap-3 ${
          isLoginRoute ? 'justify-center' : 'justify-between'
        }`}
      >
        {/* Brand Logo */}
        {!isLoginRoute && (
          <button
            onClick={() => navigateTo('/')}
            className="text-left group cursor-pointer shrink-0"
          >
            <span className="text-xl font-bold tracking-[-0.02em] uppercase flex items-center gap-1.5 leading-none text-[#121212]">
              <span>AMIAS</span>
              {CHRISTMAS_DECOR_ENABLED && (
                <Snowflake className="w-3.5 h-3.5 text-[#C9A45C] shrink-0" aria-hidden="true" />
              )}
            </span>
            <span className="text-[9px] sm:text-[10px] tracking-[0.2em] text-[#9A7634] font-medium uppercase font-sans mt-1 block">
              Textile Studio Lima
            </span>
          </button>
        )}

        {/* Main Navigation Links */}
        <nav
          className={
            isLoginRoute
              ? 'flex items-center justify-center flex-wrap gap-5 sm:gap-10 text-[11px] uppercase tracking-[0.14em] font-medium text-neutral-600'
              : 'hidden md:flex items-center gap-8 text-[11px] uppercase tracking-[0.14em] font-medium text-neutral-600'
          }
        >
          {NAV_ITEMS.map((item) => (
            <button
              key={item.href}
              onClick={() => navigateTo(item.href)}
              className={`py-1 border-b-2 transition cursor-pointer ${
                isNavActive(item.href)
                  ? 'border-[#C9A45C] text-[#121212] font-semibold'
                  : 'border-transparent hover:text-[#9A7634]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Session Controls + Cart + Mobile Drawer Toggle */}
        {!isLoginRoute && (
          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={openDrawer}
              title="Abrir bolsa de compras"
              aria-label="Abrir bolsa de compras"
              className="relative p-2 border border-neutral-200 hover:border-[#C9A45C] bg-white text-[#121212] rounded-full transition cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" />
              {totalItems > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#121212] text-[#E6C987] border border-[#C9A45C] text-[10px] font-mono font-bold flex items-center justify-center leading-none tabular-nums">
                  {totalItems > 99 ? '99+' : totalItems}
                </span>
              )}
            </button>

            {isLoggedIn ? (
              <div className="flex items-center gap-2 sm:gap-2.5">
                <NotificationsBell />
                <button
                  onClick={() => navigateTo('/profile')}
                  title="Ir a Mi Perfil & Medidas"
                  className="flex items-center gap-2 px-2.5 sm:px-3.5 py-1.5 bg-neutral-100 border border-neutral-200 rounded-full hover:border-[#C9A45C] transition cursor-pointer max-w-[140px] sm:max-w-none"
                >
                  <span className="w-6 h-6 rounded-full bg-[#121212] text-[#E6C987] ring-1 ring-[#C9A45C]/60 flex items-center justify-center text-[10px] font-bold font-mono shrink-0">
                    {getInitials(userName)}
                  </span>
                  <span className="text-xs font-bold uppercase tracking-wider text-[#121212] truncate max-w-[140px] hidden sm:inline">
                    {resolveHeaderDisplayAlias(userAlias, userName)}
                  </span>
                </button>

                <button
                  onClick={handleLogout}
                  title="Cerrar Sesión"
                  className="p-2 border border-neutral-200 hover:border-red-600 hover:bg-red-50 text-neutral-600 hover:text-red-600 rounded-full transition cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => navigateTo('/login')}
                className="btn-dawn-primary px-2.5 sm:px-5 py-2 sm:py-2.5 text-[10px] sm:text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <LogIn className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden min-[400px]:inline">Iniciar Sesión</span>
                <span className="min-[400px]:hidden">Ingresar</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Cerrar menú' : 'Abrir menú'}
              aria-expanded={mobileOpen}
              className="md:hidden p-2 rounded-xl border border-neutral-200 text-[#121212] hover:bg-neutral-100 transition cursor-pointer"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        )}
      </div>

      {/* Mobile Navigation Drawer */}
      {!isLoginRoute && mobileOpen && (
        <nav className="md:hidden border-t border-[#e8e8e8] bg-white px-4 py-4 space-y-1.5 shadow-sm">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.href}
              onClick={() => navigateTo(item.href)}
              className={`w-full text-left px-4 py-3 rounded-xl text-xs uppercase tracking-[0.16em] font-bold transition cursor-pointer block ${
                isNavActive(item.href)
                  ? 'bg-[#121212] text-[#E6C987] border border-[#C9A45C]/40'
                  : 'text-neutral-700 hover:bg-neutral-100'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>
      )}
    </header>
  );
};
