import { useEffect, useState } from 'react';
import { apiFetch } from './api';
import { withTraits } from './matching';

// Breeds are fetched once per visit and shared by every page.
let cache = null;
let pending = null;

const load = () => {
  if (cache) return Promise.resolve(cache);
  if (!pending) {
    pending = apiFetch('/api/dog-breeds')
      .then((rows) => {
        cache = rows.map(withTraits).sort((a, b) => a.name.localeCompare(b.name));
        return cache;
      })
      .finally(() => {
        pending = null;
      });
  }
  return pending;
};

export const clearBreedCache = () => {
  cache = null;
};

export function useBreeds() {
  const [state, setState] = useState({ breeds: cache || [], loading: !cache, error: null });

  useEffect(() => {
    if (cache) return;
    let active = true;
    load()
      .then((breeds) => active && setState({ breeds, loading: false, error: null }))
      .catch((error) => active && setState({ breeds: [], loading: false, error }));
    return () => {
      active = false;
    };
  }, []);

  return state;
}
