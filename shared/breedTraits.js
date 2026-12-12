// Breed trait helpers shared by the seed script (server) and the app (client).
// Traits are 1–5 ratings. Real ratings come from API Ninjas (/v1/dogs).
// When a breed isn't found there, we estimate from The Dog API's temperament,
// size and breed group, and mark the row traits_source = 'estimated'.

export const TRAIT_KEYS = [
  'energy',
  'shedding',
  'grooming',
  'barking',
  'good_with_children',
  'good_with_other_dogs',
  'good_with_strangers',
  'trainability',
  'protectiveness',
  'playfulness',
  'drooling',
];

const clamp = (n) => Math.max(1, Math.min(5, Math.round(n)));

const has = (temperament, words) => {
  const t = (temperament || '').toLowerCase();
  return words.some((w) => t.includes(w));
};

// Size from The Dog API's metric weight string, e.g. "3 - 6" (kg)
export const getSizeCategory = (weightMetric) => {
  if (!weightMetric) return null;
  const parts = weightMetric.split('-').map((s) => parseFloat(s.trim())).filter((n) => !isNaN(n));
  if (parts.length === 0) return null;
  const avg = parts.length === 2 ? (parts[0] + parts[1]) / 2 : parts[0];
  if (avg < 10) return 'Small';
  if (avg <= 25) return 'Medium';
  if (avg <= 45) return 'Large';
  return 'Giant';
};

export const estimateTraits = ({ name, temperament, breed_group, size }) => {
  const group = breed_group || '';

  let energy = { Sporting: 4, Herding: 4, Terrier: 4, Hound: 3, Working: 3, Toy: 3, 'Non-Sporting': 3 }[group] ?? 3;
  if (has(temperament, ['energetic', 'active', 'lively', 'spirited', 'tireless', 'athletic'])) energy += 1;
  if (has(temperament, ['calm', 'docile', 'quiet', 'easygoing', 'laid-back', 'gentle', 'composed'])) energy -= 1;

  let barking = { Toy: 4, Terrier: 4, Hound: 4 }[group] ?? 3;
  if (has(temperament, ['alert', 'vocal', 'watchful'])) barking += 1;
  if (has(temperament, ['quiet', 'calm', 'reserved'])) barking -= 1;

  let goodWithChildren = 3;
  if (has(temperament, ['gentle', 'patient', 'affectionate', 'friendly', 'loving', 'sweet', 'kind'])) goodWithChildren += 1;
  if (has(temperament, ['aggressive', 'dominant', 'fierce'])) goodWithChildren -= 1;

  let trainability = 3;
  if (has(temperament, ['intelligent', 'trainable', 'obedient', 'eager', 'responsive', 'willing'])) trainability += 1;
  if (has(temperament, ['stubborn', 'independent', 'willful', 'headstrong', 'aloof'])) trainability -= 1;

  let protectiveness = 3;
  if (has(temperament, ['protective', 'guard', 'watchful', 'territorial', 'fearless', 'courageous'])) protectiveness += 1;
  if (has(temperament, ['friendly', 'outgoing', 'sociable'])) protectiveness -= 1;

  let strangers = 3;
  if (has(temperament, ['friendly', 'outgoing', 'sociable', 'amiable'])) strangers += 1;
  if (has(temperament, ['reserved', 'aloof', 'wary', 'suspicious', 'shy'])) strangers -= 1;

  let playfulness = 3;
  if (has(temperament, ['playful', 'fun-loving', 'cheerful', 'merry', 'clownish'])) playfulness += 1;

  const poodleMix = isPoodleMix(name);
  const lowShedCoat = poodleMix || LOW_SHED_COATS.test(name || '');

  return {
    energy: clamp(energy),
    shedding: lowShedCoat ? (poodleMix ? 2 : 1) : 3, // otherwise no reliable signal in The Dog API data
    grooming: lowShedCoat ? 4 : 2,
    barking: clamp(barking),
    good_with_children: clamp(goodWithChildren),
    good_with_other_dogs: 3,
    good_with_strangers: clamp(strangers),
    trainability: clamp(trainability),
    protectiveness: clamp(protectiveness),
    playfulness: clamp(playfulness),
    drooling: size === 'Giant' ? 3 : 2,
  };
};


// Designer mixes with a poodle parent are bred for a low-shedding coat that needs regular grooming.
export const isPoodleMix = (name = '') => /doodle|poo\b|poo$|poo |-poo|poodle mix/i.test(name) || /^(cava|malti|yorki|shih|cocka|schnoo|peeka)poo/i.test(name.replace(/[\s-]/g, ''));

// Breeds known for continuously growing, low-shedding coats.
const LOW_SHED_COATS = /bichon|bolognese|havanese|coton|maltese|lagotto|bedlington|kerry blue|wheaten|puli|komondor|water dog|hairless|crested|schnauzer|tsvetnaya|lowchen|löwchen/i;
