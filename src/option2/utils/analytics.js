/**
 * Lightweight client-side telemetry buffer for Option 2 (Precision Trim Carpentry).
 * Stores events in-memory, mirrors to window.__lumiasiaOption2Events when available,
 * and emits a CustomEvent for experiment/analytics listeners without external requests.
 */

const option2Events = [];

/**
 * Record an Option 2 interaction or page-view telemetry event.
 *
 * @param {string} eventName
 * @param {Record<string, unknown>} [payload]
 * @returns {{ eventName: string, payload: Record<string, unknown>, timestamp: string, pathname: string }}
 */
export function trackOption2Event(eventName, payload = {}) {
  const safeName = typeof eventName === 'string' && eventName.trim() ? eventName.trim() : 'option2_unknown';
  const safePayload = payload && typeof payload === 'object' ? { ...payload } : {};
  const pathname = typeof window !== 'undefined' && window.location ? window.location.pathname : '/option-2';

  const entry = {
    eventName: safeName,
    payload: safePayload,
    timestamp: new Date().toISOString(),
    pathname,
  };

  option2Events.push(entry);

  if (typeof window !== 'undefined') {
    window.__lumiasiaOption2Events = [...option2Events];
    if (Array.isArray(window.dataLayer)) {
      window.dataLayer.push({ event: safeName, ...safePayload, pathname });
    }
    if (typeof window.dispatchEvent === 'function' && typeof CustomEvent === 'function') {
      window.dispatchEvent(new CustomEvent('lumiasia:option2-analytics', { detail: entry }));
    }
  }

  return entry;
}

/**
 * Return a shallow copy of all recorded Option 2 events in this session.
 *
 * @returns {Array<{ eventName: string, payload: Record<string, unknown>, timestamp: string, pathname: string }>}
 */
export function getOption2Events() {
  return option2Events.map((item) => ({
    ...item,
    payload: { ...item.payload },
  }));
}

/**
 * Clear all recorded Option 2 events from memory and window mirror.
 */
export function clearOption2Events() {
  option2Events.length = 0;
  if (typeof window !== 'undefined') {
    window.__lumiasiaOption2Events = [];
  }
}
