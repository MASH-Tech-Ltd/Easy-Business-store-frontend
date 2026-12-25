'use client';

import { useEffect, useRef } from 'react';
import { parseEncodedResponse } from '@/utils/apiPayload';

export interface CheckoutLeadTrackItem {
  productId?: string | undefined;
  title: string;
  price?: number | undefined;
  quantity: number;
  image?: string | undefined;
  color?: string | undefined;
  size?: string | undefined;
}

export interface CheckoutLeadTrackPayload {
  firstName?: string | undefined;
  lastName?: string | undefined;
  email?: string | undefined;
  phone?: string | undefined;
  address?: string | undefined;
  division?: string | undefined;
  district?: string | undefined;
  upazila?: string | undefined;
  items: CheckoutLeadTrackItem[];
  isSuccess: boolean;
  isProcessing: boolean;
}

function getLeadStorageKey(): string {
  if (typeof window === 'undefined') return 'checkout_lead_id';
  return `checkout_lead_id_${window.location.host}`;
}

export function getSavedCheckoutLeadId(): string | undefined {
  if (typeof window === 'undefined') return undefined;
  try {
    return window.localStorage.getItem(getLeadStorageKey()) || undefined;
  } catch {
    return undefined;
  }
}

const LEAD_SYNC_INTERVAL_MS = 60_000; // Sync checkout lead changes every 1 minute

function getLeadPendingStorageKey(): string {
  if (typeof window === 'undefined') return 'checkout_lead_pending';
  return `checkout_lead_pending_${window.location.host}`;
}

export function clearSavedCheckoutLeadId(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(getLeadStorageKey());
    window.localStorage.removeItem(getLeadPendingStorageKey());
  } catch {
    // ignore storage errors
  }
}

function saveCheckoutLeadId(id: string): void {
  if (typeof window === 'undefined' || !id) return;
  try {
    window.localStorage.setItem(getLeadStorageKey(), id);
  } catch {
    // ignore storage errors
  }
}

function normalizeValidBDPhone(raw?: string): string | null {
  if (!raw) return null;
  const cleaned = raw.replace(/[\s\-\(\)]/g, '');
  const match = cleaned.match(/^(?:\+?88)?(01[3-9]\d{8})$/);
  return match ? match[1] : null;
}

/**
 * Automatically tracks and updates abandoned checkout leads on the server
 * only once a full, valid 11-digit BD phone number is entered.
 */
export function useCheckoutLeadTracker(payload: CheckoutLeadTrackPayload): void {
  const {
    firstName,
    lastName,
    email,
    phone,
    address,
    division,
    district,
    upazila,
    items,
    isSuccess,
    isProcessing,
  } = payload;

  const latestBodyRef = useRef<string | null>(null);
  const lastSyncedBodyRef = useRef<string | null>(null);
  const serializedItems = JSON.stringify(items);

  useEffect(() => {
    if (isSuccess) {
      clearSavedCheckoutLeadId();
      latestBodyRef.current = null;
      lastSyncedBodyRef.current = null;
      return;
    }

    const validPhone = normalizeValidBDPhone(phone);
    if (!validPhone || isProcessing) {
      latestBodyRef.current = null;
      try {
        window.localStorage.removeItem(getLeadPendingStorageKey());
      } catch {}
      return;
    }

    const leadId = getSavedCheckoutLeadId();
    const requestPayload = {
      ...(leadId ? { leadId } : {}),
      firstName,
      lastName,
      email,
      phone: validPhone,
      address,
      division,
      district,
      upazila,
      items: JSON.parse(serializedItems),
      status: 'abandoned' as const,
    };

    const serialized = JSON.stringify(requestPayload);
    latestBodyRef.current = serialized;
    try {
      window.localStorage.setItem(getLeadPendingStorageKey(), serialized);
    } catch {
      // ignore storage errors
    }
  }, [
    firstName,
    lastName,
    email,
    phone,
    address,
    division,
    district,
    upazila,
    serializedItems,
    isSuccess,
    isProcessing,
  ]);

  // Batch sync pending checkout lead changes every 1 minute, and flush immediately on tab/browser close
  useEffect(() => {
    const syncPendingLead = async (useBeacon = false) => {
      let pending = latestBodyRef.current;
      if (!pending && typeof window !== 'undefined') {
        try {
          pending = window.localStorage.getItem(getLeadPendingStorageKey());
        } catch {}
      }
      if (!pending || pending === lastSyncedBodyRef.current) return;

      if (useBeacon && typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
        const blob = new Blob([pending], { type: 'application/json' });
        const sent = navigator.sendBeacon('/api/checkout-leads', blob);
        if (sent) {
          lastSyncedBodyRef.current = pending;
          try {
            window.localStorage.removeItem(getLeadPendingStorageKey());
          } catch {}
          return;
        }
      }

      try {
        const res = await fetch('/api/checkout-leads', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: pending,
          keepalive: true,
        });
        if (res.ok) {
          lastSyncedBodyRef.current = pending;
          try {
            window.localStorage.removeItem(getLeadPendingStorageKey());
          } catch {}
          const json = await parseEncodedResponse(res).catch(() => null);
          const returnedId = json?.leadId || json?.data?._id;
          if (typeof returnedId === 'string' && returnedId) {
            saveCheckoutLeadId(returnedId);
          }
        }
      } catch (err) {
        console.error('Failed to track lead', err);
      }
    };

    const intervalId = setInterval(() => {
      void syncPendingLead(false);
    }, LEAD_SYNC_INTERVAL_MS);

    const flushOnClose = () => {
      void syncPendingLead(true);
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        void syncPendingLead(true);
      }
    };

    window.addEventListener('pagehide', flushOnClose);
    window.addEventListener('beforeunload', flushOnClose);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      clearInterval(intervalId);
      window.removeEventListener('pagehide', flushOnClose);
      window.removeEventListener('beforeunload', flushOnClose);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);
}
