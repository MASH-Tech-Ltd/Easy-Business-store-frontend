'use client';

/**
 * MASH ECO — Storefront Product & Store Analytics Client
 * Handles batching, session deduplication, bot filtering,
 * and reliable transmission of product impressions & clicks.
 */

export interface TrackEventItem {
  eventType: 'product_impression' | 'product_click' | 'store_visit';
  productId?: string;
  sourcePage?: string;
  sourceSection?: string;
  timestamp: string;
}

const BATCH_FLUSH_INTERVAL_MS = 60_000; // 1 minute batch interval
const MAX_BATCH_SIZE = 100;
const QUEUE_STORAGE_KEY = 'mash_analytics_event_queue';
const LAST_FLUSH_STORAGE_KEY = 'mash_analytics_last_flush';

let eventQueue: TrackEventItem[] = [];
let flushTimer: ReturnType<typeof setTimeout> | null = null;
let currentTenantId: string = '';

// Session-level deduplication set: prevents duplicate impressions during the same browsing session
const sessionImpressionSet = new Set<string>();
const recentClickTimestamps = new Map<string, number>();

const loadQueueFromStorage = (): { tenantId: string; events: TrackEventItem[] } => {
  if (typeof window === 'undefined') return { tenantId: '', events: [] };
  try {
    const raw = window.localStorage.getItem(QUEUE_STORAGE_KEY);
    if (!raw) return { tenantId: '', events: [] };
    const parsed = JSON.parse(raw);
    return {
      tenantId: typeof parsed?.tenantId === 'string' ? parsed.tenantId : '',
      events: Array.isArray(parsed?.events) ? parsed.events : [],
    };
  } catch {
    return { tenantId: '', events: [] };
  }
};

const saveQueueToStorage = (tenantId: string, events: TrackEventItem[]) => {
  if (typeof window === 'undefined') return;
  try {
    if (events.length === 0) {
      window.localStorage.removeItem(QUEUE_STORAGE_KEY);
    } else {
      window.localStorage.setItem(
        QUEUE_STORAGE_KEY,
        JSON.stringify({ tenantId, events: events.slice(-MAX_BATCH_SIZE) })
      );
    }
  } catch {
    // ignore storage quota errors
  }
};

/**
 * Determines if current client is an excluded bot, preview, or crawler
 */
export const isTrackingExcluded = (): boolean => {
  if (typeof window === 'undefined') return true;

  // 1. Crawler / Bot check
  const ua = (navigator.userAgent || '').toLowerCase();
  if (/bot|crawler|spider|googlebot|bingbot|yandex|baiduspider|duckduckbot/i.test(ua)) {
    return true;
  }

  // 2. Internal Dashboard Preview check (e.g. ?preview=true or inside merchant theme preview iframe)
  const search = window.location.search.toLowerCase();
  if (search.includes('preview=') || search.includes('ispreview=') || search.includes('isinternalpreview=')) {
    return true;
  }
  if (window.self !== window.top) {
    try {
      // If parent is dashboard or preview frame
      return true;
    } catch {}
  }

  // 3. Exclude admin/merchant preview domains if any
  const host = window.location.host.toLowerCase();
  if (host.startsWith('admin.') || host.startsWith('merchant.') || host.startsWith('super.')) {
    return true;
  }

  return false;
};

/**
 * Gets or initializes privacy-conscious session ID
 */
export const getSessionId = (): string => {
  if (typeof window === 'undefined') return 'server_session';
  try {
    let sId = sessionStorage.getItem('visitor_session_id');
    if (!sId) {
      sId = crypto.randomUUID ? crypto.randomUUID() : `sess_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
      sessionStorage.setItem('visitor_session_id', sId);
    }
    return sId;
  } catch {
    return 'fallback_session';
  }
};

/**
 * Gets or initializes privacy-conscious persistent visitor ID
 */
export const getVisitorId = (): string => {
  if (typeof window === 'undefined') return 'server_visitor';
  try {
    let vId = localStorage.getItem('visitor_id');
    if (!vId) {
      vId = crypto.randomUUID ? crypto.randomUUID() : `vis_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
      localStorage.setItem('visitor_id', vId);
    }
    return vId;
  } catch {
    return 'fallback_visitor';
  }
};

/**
 * Flushes queued events to the backend
 */
export const flushAnalyticsQueue = async () => {
  const stored = loadQueueFromStorage();
  const effectiveTenantId = currentTenantId || stored.tenantId;
  const combinedEvents = eventQueue.length > 0 ? [...eventQueue] : stored.events;

  if (combinedEvents.length === 0 || !effectiveTenantId) return;

  const eventsToSend = combinedEvents.slice(0, MAX_BATCH_SIZE);
  const remainingEvents = combinedEvents.slice(MAX_BATCH_SIZE);

  eventQueue = remainingEvents;
  saveQueueToStorage(effectiveTenantId, remainingEvents);

  if (flushTimer) {
    clearTimeout(flushTimer);
    flushTimer = null;
  }

  try {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(LAST_FLUSH_STORAGE_KEY, String(Date.now()));
    }
  } catch {}

  const payload = {
    tenantId: effectiveTenantId,
    sessionId: getSessionId(),
    visitorId: getVisitorId(),
    events: eventsToSend,
  };

  const payloadStr = JSON.stringify(payload);

  try {
    // Prefer sendBeacon for page unload / background safety
    if (typeof navigator !== 'undefined' && navigator.sendBeacon) {
      const blob = new Blob([payloadStr], { type: 'application/json' });
      const sent = navigator.sendBeacon('/api/analytics/track', blob);
      if (sent) {
        if (remainingEvents.length > 0) scheduleFlush();
        return;
      }
    }

    await fetch('/api/analytics/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: payloadStr,
      keepalive: true,
    });
  } catch {
    // Fail silently: analytics failures must never interrupt storefront browsing
  }

  if (remainingEvents.length > 0) {
    scheduleFlush();
  }
};

/**
 * Schedules a 1-minute batch flush
 */
const scheduleFlush = () => {
  if (flushTimer) return;
  flushTimer = setTimeout(() => {
    flushTimer = null;
    void flushAnalyticsQueue();
  }, BATCH_FLUSH_INTERVAL_MS);
};

// Restore cached events on load & auto-flush immediately on tab/browser close
if (typeof window !== 'undefined') {
  const initialStored = loadQueueFromStorage();
  if (initialStored.events.length > 0 && initialStored.tenantId) {
    currentTenantId = initialStored.tenantId;
    eventQueue = initialStored.events;
    let lastFlush = 0;
    try {
      lastFlush = Number(window.localStorage.getItem(LAST_FLUSH_STORAGE_KEY) || 0);
    } catch {}
    if (Date.now() - lastFlush >= BATCH_FLUSH_INTERVAL_MS) {
      void flushAnalyticsQueue();
    } else {
      scheduleFlush();
    }
  }

  window.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
      void flushAnalyticsQueue();
    }
  });
  window.addEventListener('pagehide', () => {
    void flushAnalyticsQueue();
  });
  window.addEventListener('beforeunload', () => {
    void flushAnalyticsQueue();
  });
}

/**
 * Tracks a Product Impression
 * Counted when a product card becomes genuinely visible (>= 50% for >= 1s)
 */
export const trackProductImpression = (params: {
  productId: string;
  tenantId: string;
  sourceSection?: string;
  sourcePage?: string;
}) => {
  if (isTrackingExcluded()) return;
  if (!params.productId || !params.tenantId) return;

  currentTenantId = params.tenantId;
  const sId = getSessionId();
  const section = params.sourceSection || 'general';
  const dedupKey = `${sId}:${params.tenantId}:${params.productId}:${section}`;

  // Session-based deduplication: do not count multiple times in the same session & section
  if (sessionImpressionSet.has(dedupKey)) {
    return;
  }
  sessionImpressionSet.add(dedupKey);

  eventQueue.push({
    eventType: 'product_impression',
    productId: params.productId,
    sourcePage: params.sourcePage || (typeof window !== 'undefined' ? window.location.pathname : '/'),
    sourceSection: section,
    timestamp: new Date().toISOString(),
  });
  saveQueueToStorage(currentTenantId, eventQueue);

  if (eventQueue.length >= MAX_BATCH_SIZE) {
    void flushAnalyticsQueue();
  } else {
    scheduleFlush();
  }
};

/**
 * Tracks a Product Click
 * Queued in browser cache and flushed in 1-minute batches or immediately on tab close/navigation away
 */
export const trackProductClick = (params: {
  productId: string;
  tenantId: string;
  sourceSection?: string;
  sourcePage?: string;
}) => {
  if (isTrackingExcluded()) return;
  if (!params.productId || !params.tenantId) return;

  currentTenantId = params.tenantId;
  const now = Date.now();
  const lastClick = recentClickTimestamps.get(params.productId) || 0;

  // Prevent accidental duplicate clicks within 500ms
  if (now - lastClick < 500) {
    return;
  }
  recentClickTimestamps.set(params.productId, now);

  eventQueue.push({
    eventType: 'product_click',
    productId: params.productId,
    sourcePage: params.sourcePage || (typeof window !== 'undefined' ? window.location.pathname : '/'),
    sourceSection: params.sourceSection || 'general',
    timestamp: new Date().toISOString(),
  });
  saveQueueToStorage(currentTenantId, eventQueue);

  if (eventQueue.length >= MAX_BATCH_SIZE) {
    void flushAnalyticsQueue();
  } else {
    scheduleFlush();
  }
};

