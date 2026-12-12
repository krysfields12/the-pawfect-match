import { useSyncExternalStore } from 'react';

// Tiny localStorage-backed store that every component can subscribe to.
// Falls back to memory when storage is unavailable (private mode, blocked cookies).
export function createStore(key, initial) {
  let value = initial;
  try {
    const raw = localStorage.getItem(key);
    if (raw) value = JSON.parse(raw);
  } catch {
    /* keep initial */
  }
  const listeners = new Set();

  const set = (next) => {
    value = typeof next === 'function' ? next(value) : next;
    try {
      if (value === null) localStorage.removeItem(key);
      else localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* memory only */
    }
    listeners.forEach((l) => l());
  };

  const subscribe = (listener) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  };

  const get = () => value;
  const useValue = () => useSyncExternalStore(subscribe, get, get);

  return { get, set, useValue };
}
