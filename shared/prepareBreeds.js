// Turns raw dog_breeds rows into the list the app uses. Shared by the
// export script (build time) and the app (when it refreshes from the API).
import { estimateTraits, getSizeCategory } from './breedTraits.js';
import { ensureSlugs } from './slug.js';
import { familiarityBonus } from './familiar.js';

// The Dog API uses ~27 group labels from different kennel clubs. Fold them into 8.
const GROUPS = {
  Sporting: 'Sporting',
  Hound: 'Hound',
  'Scent Hound': 'Hound',
  Scenthound: 'Hound',
  Sighthound: 'Hound',
  'Sighthound & Pariah': 'Hound',
  Working: 'Working',
  Guardian: 'Working',
  Terrier: 'Terrier',
  Toy: 'Toy',
  Companion: 'Toy',
  'Non-Sporting': 'Non-Sporting',
  Utility: 'Non-Sporting',
  Herding: 'Herding',
  'Pastoral/Herding': 'Herding',
  Spitz: 'Spitz and primitive',
  'Spitz-type': 'Spitz and primitive',
  'Spitz and Primitive Types': 'Spitz and primitive',
  Northern: 'Spitz and primitive',
  Primitive: 'Spitz and primitive',
  'Primitive/Wild Canid': 'Spitz and primitive',
  Pariah: 'Spitz and primitive',
  Landrace: 'Spitz and primitive',
  Mixed: 'Mixed and designer',
  'Mixed breed': 'Mixed and designer',
};

// Breeds people often meet in the US (shelters, neighbors, designer breeders)
// that API Ninjas doesn't rate. They count as common even with estimated ratings.
const ALSO_COMMON = [
  'American Pit Bull Terrier',
  'American Bulldog',
  'American Bully',
  'Alaskan Husky',
  'Alaskan Klee Kai',
  'Labradoodle',
  'Goldendoodle',
  'Bernedoodle',
  'Aussiedoodle',
  'Sheepadoodle',
  'Cockapoo',
  'Cavapoo',
  'Maltipoo',
  'Yorkipoo',
  'Shih-Poo',
  'Puggle',
  'Pomsky',
  'Morkie',
  'Chiweenie',
];

const norm = (s = '') => s.toLowerCase().normalize('NFD').replace(/[^a-z]/g, '');
const ALSO_COMMON_SET = new Set(ALSO_COMMON.map(norm));

const CLEAN_GROUPS = new Set(Object.values(GROUPS));

// Safe to run twice: already-clean names pass through.
export const normalizeGroup = (group) => {
  if (!group) return null;
  const g = group.trim();
  return CLEAN_GROUPS.has(g) ? g : GROUPS[g] ?? null;
};

export const prepareBreed = (row) => {
  const size = row.size || getSizeCategory(row.weight);
  const base = { ...row, size, breed_group: normalizeGroup(row.breed_group) };
  const rated = Boolean(row.energy) && row.traits_source === 'api-ninjas';
  // Estimated ratings are recomputed every time, so improvements to the estimator
  // apply without reseeding the database.
  const traits = rated ? {} : { ...estimateTraits({ ...row, size }), traits_source: 'estimated' };
  const common = rated || ALSO_COMMON_SET.has(norm(row.name)) || familiarityBonus(row.name) > 0;
  return { ...base, ...traits, common };
};

// Normalize, drop duplicate names (keeping the best-rated copy), and sort A–Z.
export const prepareBreeds = (rows) => {
  const byName = new Map();
  for (const row of rows) {
    const breed = prepareBreed(row);
    const key = norm(breed.name);
    const existing = byName.get(key);
    const better =
      !existing ||
      (breed.traits_source === 'api-ninjas' && existing.traits_source !== 'api-ninjas') ||
      (!existing.image_url && breed.image_url);
    if (better) byName.set(key, breed);
  }
  const sorted = [...byName.values()].sort((a, b) => a.name.localeCompare(b.name));
  return ensureSlugs(sorted.map((b) => ({ ...b, slug: undefined })));
};

// Fields the app actually uses; keeps the static file small.
export const PUBLIC_FIELDS = [
  'id', 'slug', 'name', 'image_url', 'temperament', 'life_span', 'weight', 'height', 'breed_group',
  'bred_for', 'origin', 'size', 'energy', 'shedding', 'grooming', 'barking', 'good_with_children',
  'good_with_other_dogs', 'good_with_strangers', 'trainability', 'protectiveness', 'traits_source', 'common',
];

export const toPublic = (breed) => Object.fromEntries(PUBLIC_FIELDS.map((k) => [k, breed[k] ?? null]));
