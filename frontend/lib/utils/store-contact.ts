import { useEffect, useState } from 'react';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';
const FALLBACK_WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '51910421655';
const STORAGE_KEY = 'amias_store_whatsapp';
export const STORE_CONTACT_CHANGE_EVENT = 'amias-store-contact-change';

let memoryWhatsappNumber: string | null = null;
let inFlightPromise: Promise<string> | null = null;

export function normalizeStoreWhatsAppNumber(raw?: string | null): string {
  const digits = (raw || '').replace(/\D/g, '');
  if (!digits) return FALLBACK_WHATSAPP_NUMBER;
  if (digits.length === 9 && digits.startsWith('9')) return `51${digits}`;
  if (digits.startsWith('51') && digits.length >= 11) return digits;
  return digits;
}

export function getCachedStoreWhatsAppNumber(): string {
  if (memoryWhatsappNumber) return memoryWhatsappNumber;
  if (typeof window !== 'undefined') {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      memoryWhatsappNumber = normalizeStoreWhatsAppNumber(saved);
      return memoryWhatsappNumber;
    }
  }
  return FALLBACK_WHATSAPP_NUMBER;
}

export function setCachedStoreWhatsAppNumber(rawPhone?: string | null): string {
  const normalized = normalizeStoreWhatsAppNumber(rawPhone);
  memoryWhatsappNumber = normalized;
  if (typeof window !== 'undefined') {
    localStorage.setItem(STORAGE_KEY, normalized);
    window.dispatchEvent(new Event(STORE_CONTACT_CHANGE_EVENT));
  }
  return normalized;
}

export async function loadStoreSupportContact(force = false): Promise<string> {
  if (typeof window === 'undefined') return FALLBACK_WHATSAPP_NUMBER;
  if (!force && memoryWhatsappNumber) return memoryWhatsappNumber;
  if (!force && inFlightPromise) return inFlightPromise;

  inFlightPromise = fetch(`${API_BASE}/auth/support-contact`, { cache: 'no-store' })
    .then((res) => (res.ok ? res.json() : null))
    .then((data) => {
      if (data?.whatsappNumber) {
        return setCachedStoreWhatsAppNumber(data.whatsappNumber);
      }
      return getCachedStoreWhatsAppNumber();
    })
    .catch(() => getCachedStoreWhatsAppNumber())
    .finally(() => {
      inFlightPromise = null;
    });

  return inFlightPromise;
}

export function useStoreWhatsAppNumber(): string {
  const [phone, setPhone] = useState<string>(FALLBACK_WHATSAPP_NUMBER);

  useEffect(() => {
    setPhone(getCachedStoreWhatsAppNumber());
    loadStoreSupportContact().then((next) => setPhone(next));

    const handleSync = () => setPhone(getCachedStoreWhatsAppNumber());
    window.addEventListener(STORE_CONTACT_CHANGE_EVENT, handleSync);
    return () => window.removeEventListener(STORE_CONTACT_CHANGE_EVENT, handleSync);
  }, []);

  return phone;
}
