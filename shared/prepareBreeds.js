// Turns raw dog_breeds rows into the list the app uses. Shared by the
// export script (build time) and the app (when it refreshes from the API).
import { estimateTraits, getSizeCategory } from './breedTraits.js';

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

export const normalizeGroup = (group) => (group ? GROUPS[group.trim()] ?? null : null);

export const prepareBreed = (row) => {
  const size = row.size || getSizeCategory(row.weight);
  const base = { ...row, size, breed_group: normalizeGroup(row.breed_group) };
  const traits = row.energy ? {} : { ...estimateTraits({ ...row, size }), traits_source: 'estimated' };
  const rated = (row.energy ? row.traits_source : 'estimated') === 'api-ninjas';
  return { ...base, ...traits, common: rated || ALSO_COMMON_SET.has(norm(row.name)) };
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
  return [...byName.values()].sort((a, b) => a.name.localeCompare(b.name));
};

// Fields the app actually uses; keeps the static file small.
export const PUBLIC_FIELDS = [
  'id', 'name', 'image_url', 'temperament', 'life_span', 'weight', 'height', 'breed_group',
  'bred_for', 'origin', 'size', 'energy', 'shedding', 'grooming', 'barking', 'good_with_children',
  'good_with_other_dogs', 'good_with_strangers', 'trainability', 'protectiveness', 'traits_source', 'common',
];

export const toPublic = (breed) => Object.fromEntries(PUBLIC_FIELDS.map((k) => [k, breed[k] ?? null]));
