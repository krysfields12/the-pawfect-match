// Server-only trait helpers for the seed script.
import { TRAIT_KEYS } from '../../shared/breedTraits.js';

export { TRAIT_KEYS, getSizeCategory, estimateTraits } from '../../shared/breedTraits.js';

const clamp = (n) => Math.max(1, Math.min(5, Math.round(n)));

const normalize = (name) => name.toLowerCase().replace(/[^a-z]/g, '');

// Looks up one breed on API Ninjas. Returns trait object or null.
export const fetchNinjaTraits = async (axios, apiKey, name) => {
  try {
    const res = await axios.get('https://api.api-ninjas.com/v1/dogs', {
      headers: { 'X-Api-Key': apiKey },
      // API Ninjas doesn't match accented names ("Bichon Frisé"), so send plain letters.
      params: { name: name.normalize('NFD').replace(/[\u0300-\u036f]/g, '') },
    });
    const results = res.data || [];
    if (results.length === 0) return null;
    // Prefer an exact name match; fall back to the first result.
    const exact = results.find((r) => normalize(r.name) === normalize(name));
    const match = exact || results[0];
    const traits = {};
    for (const key of TRAIT_KEYS) {
      if (typeof match[key] === 'number' && match[key] > 0) traits[key] = clamp(match[key]);
    }
    return Object.keys(traits).length >= 6 ? traits : null;
  } catch (err) {
    console.warn(`  API Ninjas lookup failed for ${name}:`, err.response?.status || err.message);
    return null;
  }
};
