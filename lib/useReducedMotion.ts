import { useSyncExternalStore } from 'react';

/**
 * Reduced motion follows the operating system unless the visitor overrides it
 * with the footer control; the override is remembered on this device.
 */
const QUERY = '(prefers-reduced-motion: reduce)';
const STORAGE_KEY = 'shoes-on-the-go:motion';
const CHANGE_EVENT = 'shoes-on-the-go:motion-change';

/** Used when storage is unavailable (some private modes): lasts for this visit. */
let sessionOverride: boolean | null = null;

function readOverride(): boolean | null {
  if (sessionOverride !== null) return sessionOverride;
  try {
    const value = window.localStorage.getItem(STORAGE_KEY);
    return value === 'reduced' ? true : value === 'full' ? false : null;
  } catch {
    return null;
  }
}

function subscribe(onChange: () => void) {
  const media = window.matchMedia(QUERY);
  media.addEventListener('change', onChange);
  window.addEventListener('storage', onChange);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    media.removeEventListener('change', onChange);
    window.removeEventListener('storage', onChange);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

const getSnapshot = () => readOverride() ?? window.matchMedia(QUERY).matches;
const getServerSnapshot = () => false;

export function setReducedMotion(reduced: boolean) {
  try {
    window.localStorage.setItem(STORAGE_KEY, reduced ? 'reduced' : 'full');
  } catch {
    sessionOverride = reduced;
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function useReducedMotion(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
