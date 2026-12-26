import { useSyncExternalStore } from 'react';

/**
 * Model download progress, outside React state so only the loader
 * re-renders while bytes arrive.
 */
export type LoadProgress = { loaded: number; total: number };

let state: LoadProgress = { loaded: 0, total: 0 };
const listeners = new Set<() => void>();

export function reportProgress(event: ProgressEvent) {
  const next = { loaded: event.loaded, total: event.lengthComputable ? event.total : 0 };
  // Only notify on visible changes: whole percent, or every 64 KB without a total.
  const step = next.total ? Math.floor((next.loaded / next.total) * 100) : next.loaded >> 16;
  const prev = state.total ? Math.floor((state.loaded / state.total) * 100) : state.loaded >> 16;
  state = next;
  if (step !== prev) listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

const getSnapshot = () => state;
const serverSnapshot: LoadProgress = { loaded: 0, total: 0 };

export function useLoadProgress() {
  return useSyncExternalStore(subscribe, getSnapshot, () => serverSnapshot);
}
