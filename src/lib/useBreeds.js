import { useEffect, useState } from 'react';
import { apiFetch } from './api';
import { prepareBreeds } from '../../shared/prepareBreeds.js';

// Breed data loads in two steps:
// 1. /data/breeds.json, a static file deployed with the site (instant, works even if the API is down)
// 2. a background refresh from the API, so admin edits show up without a redeploy
let cache = null;
let loading = null;
let refreshed = false;
const listeners = new Set();

const publish = (breeds) => {
  cache = breeds;
  listeners.forEach((l) => l(breeds));
};

const fromApi = async () => prepareBreeds(await apiFetch('/api/dog-breeds'));

const fromStatic = async () => {
  const res = await fetch('/data/breeds.json');
  if (!res.ok) throw new Error(`breeds.json: ${res.status}`);
  const data = await res.json();
  // Re-run preparation so fixes to estimates and the common list apply to older exports too.
  return prepareBreeds(data.breeds);
};

const refreshInBackground = () => {
  if (refreshed) return;
  refreshed = true;
  fromApi()
    .then((breeds) => breeds.length && publish(breeds))
    .catch(() => {
      /* keep the static copy */
    });
};

const load = () => {
  if (cache) return Promise.resolve(cache);
  if (!loading) {
    loading = fromStatic()
      .then((breeds) => {
        publish(breeds);
        refreshInBackground();
        return breeds;
      })
      .catch(async () => {
        // No static file (e.g. local dev before the first export): use the API directly.
        refreshed = true;
        const breeds = await fromApi();
        publish(breeds);
        return breeds;
      })
      .finally(() => {
        loading = null;
      });
  }
  return loading;
};

// Admin changes: fetch fresh data from the API right away.
export const clearBreedCache = () => {
  refreshed = false;
  refreshInBackground();
};

export function useBreeds() {
  const [state, setState] = useState({ breeds: cache || [], loading: !cache, error: null });

  useEffect(() => {
    const listener = (breeds) => setState({ breeds, loading: false, error: null });
    listeners.add(listener);
    if (!cache) {
      load().catch((error) => setState({ breeds: [], loading: false, error }));
    }
    return () => {
      listeners.delete(listener);
    };
  }, []);

  return state;
}

// Breeds most people will actually meet. Rare breeds stay browsable but are opt-in.
export const commonOnly = (breeds) => breeds.filter((b) => b.common !== false);
