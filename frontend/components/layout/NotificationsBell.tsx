'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Bell, CheckCheck, AlertCircle, CheckCircle2, Package, Truck } from 'lucide-react';
import { ordersApi } from '../../lib/api';

interface ClientNotificationItem {
  id: string;
  type: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export const NotificationsBell: React.FC = () => {
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [open, setOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [items, setItems] = useState<ClientNotificationItem[]>([]);

  const loadNotifications = async () => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('access_token') : null;
    if (!token) return;
    try {
      const res = await ordersApi.getMyNotifications(token);
      setUnreadCount(res.unreadCount || 0);
      setItems(Array.isArray(res.notifications) ? res.notifications : []);
    } catch {
      // Ignore silent polling errors
    }
  };

  useEffect(() => {
    loadNotifications();
    const interval = setInterval(loadNotifications, 30_000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const handleOpenItem = async (notif: ClientNotificationItem) => {
    const token = localStorage.getItem('access_token') || '';
    if (!notif.isRead && token) {
      try {
        await ordersApi.markNotificationAsRead(notif.id, token);
        setItems((prev) => prev.map((n) => (n.id === notif.id ? { ...n, isRead: true } : n)));
        setUnreadCount((prev) => Math.max(0, prev - 1));
      } catch {
        // Ignore non-blocking read toggle
      }
    }
    setOpen(false);
    router.push('/profile');
  };

  const handleMarkAllRead = async () => {
    const token = localStorage.getItem('access_token') || '';
    if (!token) return;
    try {
      await ordersApi.markAllNotificationsAsRead(token);
      setItems((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch {
      // Ignore
    }
  };

  const renderIcon = (type: string) => {
    if (type === 'ORDER_REJECTED') {
      return <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />;
    }
    if (type === 'ORDER_DISPATCHED') {
      return <Truck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />;
    }
    if (type === 'ORDER_READY') {
      return <CheckCircle2 className="w-4 h-4 text-[#9A7634] shrink-0 mt-0.5" />;
    }
    return <Package className="w-4 h-4 text-[#121212] shrink-0 mt-0.5" />;
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => {
          setOpen((prev) => !prev);
          if (!open) loadNotifications();
        }}
        title="Notificaciones de mis pedidos"
        className="relative p-2 border border-neutral-200 hover:border-[#C9A45C] text-neutral-700 hover:text-[#121212] rounded-full transition cursor-pointer"
        aria-label="Notificaciones"
      >
        <Bell className="w-4 h-4" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-red-600 text-white text-[10px] font-bold flex items-center justify-center leading-none">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white border border-[#d4d4d4] rounded-2xl shadow-xl z-50 overflow-hidden">
          <div className="px-4 py-3 border-b border-[#efefef] flex items-center justify-between gap-2 bg-[#fafafa]">
            <span className="text-xs font-bold uppercase tracking-wider text-[#121212]">
              Notificaciones
            </span>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={handleMarkAllRead}
                className="text-[11px] font-semibold text-[#9A7634] hover:text-[#121212] inline-flex items-center gap-1 cursor-pointer"
              >
                <CheckCheck className="w-3.5 h-3.5" />
                <span>Marcar leídas</span>
              </button>
            )}
          </div>

          <div className="max-h-80 overflow-y-auto divide-y divide-[#f2f2f2]">
            {items.length === 0 ? (
              <div className="p-6 text-center text-xs text-neutral-500">
                No tienes notificaciones por el momento.
              </div>
            ) : (
              items.map((notif) => (
                <button
                  key={notif.id}
                  type="button"
                  onClick={() => handleOpenItem(notif)}
                  className={`w-full text-left px-4 py-3 hover:bg-[#fafafa] transition flex items-start gap-3 cursor-pointer ${
                    !notif.isRead ? 'bg-amber-50/40' : 'bg-white'
                  }`}
                >
                  {renderIcon(notif.type)}
                  <div className="flex-1 min-w-0 space-y-0.5">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-xs font-semibold truncate ${
                          notif.type === 'ORDER_REJECTED' ? 'text-red-700' : 'text-[#121212]'
                        }`}
                      >
                        {notif.title}
                      </span>
                      {!notif.isRead && (
                        <span className="w-2 h-2 rounded-full bg-red-600 shrink-0" />
                      )}
                    </div>
                    <p className="text-[11px] text-neutral-600 leading-relaxed line-clamp-2">
                      {notif.message}
                    </p>
                    <span className="text-[10px] font-mono text-neutral-400 block pt-0.5">
                      {new Date(notif.createdAt).toLocaleString('es-PE')}
                    </span>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};
