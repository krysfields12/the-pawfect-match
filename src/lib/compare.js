import { createStore } from './browserStore';

export const MAX_COMPARE = 3;

const store = createStore('pawfect-compare', []);

export const useCompare = () => store.useValue();

export const toggleCompare = (id) =>
  store.set((ids) => {
    const key = String(id);
    if (ids.includes(key)) return ids.filter((x) => x !== key);
    if (ids.length >= MAX_COMPARE) return ids;
    return [...ids, key];
  });

export const setCompare = (ids) => store.set(ids.map(String).slice(0, MAX_COMPARE));

export const clearCompare = () => store.set([]);
