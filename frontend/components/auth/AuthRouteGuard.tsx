'use client';

import React, { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import {
  AUTH_CHANGE_EVENT,
  UserRole,
  isStaffRole,
  resolveSession,
} from '../../lib/auth/session';
import { BrandFullScreenLoader } from '../ui/BrandStateViews';

/** Rutas que requieren sesión de CLIENTE. */
const CLIENT_PROTECTED_ROUTES = ['/profile', '/customer', '/checkout'];
const PUBLIC_STOREFRONT_ROUTES = ['/', '/catalog', '/custom', '/about'];

function matches(pathname: string, route: string): boolean {
  if (route === '/') return pathname === '/';
  return pathname === route || pathname.startsWith(route + '/');
}

function isPublicStorefront(pathname: string): boolean {
  return PUBLIC_STOREFRONT_ROUTES.some((r) => matches(pathname, r));
}

/**
 * Decide si la ruta está permitida para el rol actual.
 * Devuelve la ruta destino si hay que redirigir, o `null` si se permite el acceso.
 *
 *  - ADMIN / OPERARIO → solo /admin/*. Todo lo demás → /admin/production.
 *  - CLIENT           → vistas de cliente (incluye "/"). "/login" y /admin/* → "/".
 *  - Visitante        → inicio y vistas públicas ("/", "/catalog", "/custom", "/about").
 *                       /admin/*, /profile, /customer/*, /checkout → /login.
 */
function resolveRedirect(pathname: string, search: string, role: UserRole | null): string | null {
  const isAdminRoute = matches(pathname, '/admin');
  const isClientProtected = CLIENT_PROTECTED_ROUTES.some((r) => matches(pathname, r));

  if (isStaffRole(role)) {
    if (!isAdminRoute || pathname === '/admin') return '/admin/production';
    return null;
  }

  if (role === 'CLIENT') {
    if (isAdminRoute || pathname === '/login') return '/';
    return null;
  }

  // Visitante sin sesión
  if (isAdminRoute) return '/login';
  if (isClientProtected) return `/login?next=${encodeURIComponent(pathname + search)}`;
  return null;
}

export const AuthRouteGuard: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const pathname = usePathname() || '/';
  const router = useRouter();
  const [authorizedPath, setAuthorizedPath] = useState<string | null>(null);
  const [recheckTick, setRecheckTick] = useState(0);

  // Re-evaluar cuando la sesión cambia (logout, otra pestaña, etc.)
  useEffect(() => {
    const onAuthChange = () => setRecheckTick((t) => t + 1);
    const onStorage = (e: StorageEvent) => {
      if (e.key === null || e.key === 'access_token' || e.key === 'user_role') onAuthChange();
    };
    window.addEventListener(AUTH_CHANGE_EVENT, onAuthChange);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener(AUTH_CHANGE_EVENT, onAuthChange);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      const session = await resolveSession();
      if (cancelled) return;

      const target = resolveRedirect(pathname, window.location.search, session?.role ?? null);
      if (target) {
        setAuthorizedPath(null);
        router.replace(target);
      } else {
        setAuthorizedPath(pathname);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [pathname, recheckTick, router]);

  // Rutas privadas esperan confirmación de sesión antes de renderizar; vistas públicas navegan sin parpadeo de spinner
  if (authorizedPath !== pathname && !isPublicStorefront(pathname)) {
    return <BrandFullScreenLoader label="Verificando acceso..." />;
  }

  return <>{children}</>;
};
