// Breed matching. Every rule is plain and explainable: each one returns a fit
// from 0 to 1, a weight, and the sentence we show the user when it helps or hurts.
import { estimateTraits, getSizeCategory } from '../../shared/breedTraits.js';
import { familiarityBonus } from '../../shared/familiar.js';
import { climateTraits } from '../../shared/climate.js';

const SIZE_ORDER = ['Small', 'Medium', 'Large', 'Giant'];

// Fill in traits for rows seeded before trait columns existed.
export const withTraits = (breed) => {
  if (breed.energy && breed.traits_source !== 'estimated') return breed;
  const size = breed.size || getSizeCategory(breed.weight);
  return { ...breed, size, ...estimateTraits({ ...breed, size }), traits_source: 'estimated' };
};

const pick = (value, table, fallback = 0) => table[value] ?? fallback;

// Quiz question id -> matching rule id, for must-have answers.
const MUST_TO_RULE = {
  home: 'space',
  activity: 'energy',
  allergies: 'shedding',
  noise: 'barking',
};

const RULES = [
  {
    id: 'energy',
    applies: () => true,
    weight: () => 3,
    fit: (b, a) => {
      const target = pick(a.activity, { low: 1.5, moderate: 2.75, high: 4, very_high: 5 }, 3);
      return 1 - Math.min(Math.abs(b.energy - target), 4) / 4;
    },
    reason: (b, a) =>
      b.energy >= 4
        ? `Has the energy to keep up with ${a.activity === 'very_high' ? 'runs and hikes' : 'long daily walks'}`
        : b.energy <= 2
          ? 'Content with short walks and a lot of couch time'
          : 'Happy with a good daily walk and some play',
    concern: (b, a) => {
      const target = pick(a.activity, { low: 1.5, moderate: 2.75, high: 4, very_high: 5 }, 3);
      return b.energy > target
        ? 'Needs more exercise than you have time for, and may get restless'
        : 'May be too laid-back to join you on long outings';
    },
  },
  {
    id: 'space',
    applies: () => true,
    weight: (a) => (a.home === 'apartment' ? 2.5 : 1.5),
    fit: (b, a) => {
      const table = {
        apartment: { Small: 1, Medium: 0.75, Large: 0.3, Giant: 0.1 },
        house_small: { Small: 1, Medium: 1, Large: 0.75, Giant: 0.45 },
        house_large: { Small: 0.9, Medium: 1, Large: 1, Giant: 1 },
        rural: { Small: 0.8, Medium: 1, Large: 1, Giant: 1 },
      }[a.home] || {};
      let fit = table[b.size] ?? 0.7;
      if (a.home === 'apartment' && b.energy >= 5) fit -= 0.3;
      return Math.max(0, fit);
    },
    reason: (b, a) =>
      a.home === 'apartment' ? 'Small enough to live comfortably in an apartment' : 'A good fit for the space you have',
    concern: (b, a) =>
      a.home === 'apartment' ? `A ${b.size?.toLowerCase() || 'big'}, active dog can feel cramped in an apartment` : 'Would do best with more room than you have',
  },
  {
    id: 'size',
    applies: (a) => a.size && a.size !== 'any',
    weight: () => 2,
    fit: (b, a) => {
      const diff = Math.abs(SIZE_ORDER.indexOf(b.size) - SIZE_ORDER.indexOf(a.size));
      if (SIZE_ORDER.indexOf(b.size) === -1) return 0.5;
      return diff === 0 ? 1 : diff === 1 ? 0.45 : 0;
    },
    reason: (b) => `The ${b.size?.toLowerCase()} size you asked for`,
    concern: (b, a) => `${b.size} rather than the ${a.size.toLowerCase()} size you wanted`,
  },
  {
    id: 'experience',
    applies: (a) => a.experience !== 'experienced',
    weight: (a) => (a.experience === 'first' ? 2.5 : 1.5),
    fit: (b, a) =>
      a.experience === 'first'
        ? pick(b.trainability, { 5: 1, 4: 0.9, 3: 0.55, 2: 0.2, 1: 0 })
        : pick(b.trainability, { 5: 1, 4: 1, 3: 0.85, 2: 0.5, 1: 0.3 }),
    reason: () => 'Eager to learn, which makes training easier',
    concern: () => 'Can be stubborn to train, a challenge for a first dog',
  },
  {
    id: 'kids',
    applies: (a) => a.kids && a.kids !== 'none',
    weight: (a) => (a.kids === 'young' ? 3 : 2),
    fit: (b, a) =>
      a.kids === 'young'
        ? pick(b.good_with_children, { 5: 1, 4: 0.8, 3: 0.4, 2: 0, 1: 0 })
        : pick(b.good_with_children, { 5: 1, 4: 1, 3: 0.75, 2: 0.3, 1: 0 }),
    dealbreaker: (b, a) => a.kids === 'young' && b.good_with_children <= 2,
    reason: () => 'Known for being patient and gentle with children',
    concern: () => 'Not always patient with young children',
  },
  {
    id: 'dogs',
    applies: (a) => a.dogs === 'yes' || a.dogs === 'later',
    weight: (a) => (a.dogs === 'yes' ? 2 : 1),
    fit: (b) => pick(b.good_with_other_dogs, { 5: 1, 4: 0.85, 3: 0.5, 2: 0.15, 1: 0 }),
    reason: () => 'Usually gets along well with other dogs',
    concern: () => 'May not get along with the dog you already have',
  },
  {
    id: 'shedding',
    applies: (a) => a.allergies && a.allergies !== 'fine',
    weight: (a) => (a.allergies === 'allergic' ? 4 : 2),
    fit: (b, a) =>
      a.allergies === 'allergic'
        ? pick(b.shedding, { 1: 1, 2: 0.6, 3: 0.15, 4: 0, 5: 0 })
        : pick(b.shedding, { 1: 1, 2: 1, 3: 0.65, 4: 0.3, 5: 0 }),
    dealbreaker: (b, a) => a.allergies === 'allergic' && b.shedding >= 3,
    reason: () => 'Sheds very little',
    concern: (b, a) => (a.allergies === 'allergic' ? 'Sheds enough to bother allergies' : 'Sheds a lot, so expect hair on everything'),
  },
  {
    id: 'grooming',
    applies: (a) => a.grooming && a.grooming !== 'lots',
    weight: (a) => (a.grooming === 'minimal' ? 2 : 1),
    fit: (b, a) =>
      a.grooming === 'minimal'
        ? pick(b.grooming, { 1: 1, 2: 0.85, 3: 0.45, 4: 0.15, 5: 0 })
        : pick(b.grooming, { 1: 1, 2: 1, 3: 1, 4: 0.55, 5: 0.25 }),
    reason: () => 'Low-maintenance coat',
    concern: () => 'Needs regular brushing or trips to the groomer',
  },
  {
    id: 'barking',
    applies: (a) => a.noise && a.noise !== 'any',
    weight: (a) => (a.noise === 'quiet' ? (a.home === 'apartment' ? 3 : 2.5) : 1),
    fit: (b, a) =>
      a.noise === 'quiet'
        ? pick(b.barking, { 1: 1, 2: 0.85, 3: 0.4, 4: 0.1, 5: 0 })
        : pick(b.barking, { 1: 1, 2: 1, 3: 1, 4: 0.6, 5: 0.3 }),
    reason: () => 'A quiet breed that rarely barks',
    concern: () => 'Tends to be vocal, which neighbors may notice',
  },
  {
    id: 'climate',
    applies: (a) => a.climate === 'hot' || a.climate === 'cold',
    weight: (a) => (a.climate === 'hot' ? 2.5 : 1.5),
    fit: (b, a) => {
      const c = climateTraits(b.name);
      if (a.climate === 'hot') return c.flatFaced ? 0.1 : c.heavyCoat ? 0.25 : 1;
      return c.feelsCold ? 0.4 : c.heavyCoat ? 1 : 0.9;
    },
    reason: (b, a) => (a.climate === 'cold' && climateTraits(b.name).heavyCoat ? 'Built for cold, snowy winters' : a.climate === 'hot' ? 'Copes with heat better than flat-faced or thick-coated breeds' : 'Handles cold weather well'),
    concern: (b, a) =>
      a.climate === 'hot'
        ? climateTraits(b.name).flatFaced
          ? 'A flat face makes hot weather risky: it overheats easily'
          : 'A thick coat makes hot summers hard on it'
        : 'Feels the cold, so plan on a coat for winter walks',
  },
  {
    id: 'role',
    applies: (a) => a.role && a.role !== 'any',
    weight: () => 1.5,
    fit: (b, a) =>
      a.role === 'watchdog'
        ? pick(b.protectiveness, { 5: 1, 4: 0.9, 3: 0.55, 2: 0.2, 1: 0 })
        : pick(b.good_with_strangers, { 5: 1, 4: 0.9, 3: 0.55, 2: 0.2, 1: 0 }),
    reason: (b, a) => (a.role === 'watchdog' ? 'A natural watchdog that will let you know when someone comes by' : 'Friendly with strangers and visitors'),
    concern: (b, a) => (a.role === 'watchdog' ? "More likely to greet a stranger than warn you" : 'Can be wary or reserved with strangers'),
  },
];

export const scoreBreed = (rawBreed, answers) => {
  const breed = withTraits(rawBreed);
  let total = 0;
  let weights = 0;
  let dealbreaker = false;
  const strengths = [];
  const concerns = [];

  // Must-haves are question ids; map them to the rules they control.
  const mustRules = new Set((answers.must || []).map((id) => MUST_TO_RULE[id] || id));
  const mustMissed = [];

  for (const rule of RULES) {
    if (!rule.applies(answers)) continue;
    const must = mustRules.has(rule.id);
    const weight = rule.weight(answers) * (must ? 2 : 1);
    const fit = rule.fit(breed, answers);
    total += fit * weight;
    weights += weight;
    if (rule.dealbreaker?.(breed, answers)) dealbreaker = true;
    if (must && fit < 0.5) {
      dealbreaker = true;
      mustMissed.push(rule.id);
    }
    if (fit >= 0.85) strengths.push({ id: rule.id, weight, text: rule.reason(breed, answers) });
    if (fit < 0.4) concerns.push({ id: rule.id, weight, text: rule.concern(breed, answers) });
  }

  let score = weights ? (total / weights) * 100 : 0;
  if (dealbreaker) score *= 0.6;

  const byWeight = (x, y) => y.weight - x.weight;
  return {
    ...breed,
    mustMissed,
    score: Math.round(score),
    reasons: strengths.sort(byWeight).slice(0, 3).map((s) => s.text),
    concerns: concerns.sort(byWeight).slice(0, 2).map((c) => c.text),
  };
};

// Ranks by score, with a small nudge toward familiar breeds so near-ties don't
// fall back to alphabetical order. The score shown to people is unchanged.
export const rankBreeds = (breeds, answers, limit = 5) =>
  breeds
    .map((b) => scoreBreed(b, answers))
    .map((b) => ({ b, key: b.score + familiarityBonus(b.name) }))
    .sort((x, y) => y.key - x.key || y.b.score - x.b.score || x.b.name.localeCompare(y.b.name))
    .slice(0, limit)
    .map(({ b }) => b);

// Plain-language trait descriptions used on profiles and cards.
export const TRAIT_LABELS = {
  energy: { label: 'Energy', low: 'Calm', high: 'Very active' },
  shedding: { label: 'Shedding', low: 'Barely sheds', high: 'Sheds a lot' },
  grooming: { label: 'Grooming', low: 'Easy care', high: 'High upkeep' },
  barking: { label: 'Barking', low: 'Quiet', high: 'Vocal' },
  trainability: { label: 'Trainability', low: 'Stubborn', high: 'Eager to learn' },
  good_with_children: { label: 'With kids', low: 'Use caution', high: 'Great with kids' },
  good_with_other_dogs: { label: 'With other dogs', low: 'Prefers to be solo', high: 'Loves other dogs' },
  good_with_strangers: { label: 'With strangers', low: 'Reserved', high: 'Everyone’s friend' },
  protectiveness: { label: 'Protectiveness', low: 'Easygoing', high: 'Watchful guard' },
};

// "Good fit if / Think twice if" lists for a breed profile.
export const fitNotes = (rawBreed) => {
  const b = withTraits(rawBreed);
  const good = [];
  const caution = [];
  if (b.energy >= 4) good.push('you want a partner for running, hiking or long walks');
  if (b.energy <= 2) good.push('you want a calm companion for a relaxed home');
  if (b.energy >= 4) caution.push('you can only manage short daily walks');
  if (b.trainability >= 4) good.push("you're new to dogs or want to try training and dog sports");
  if (b.trainability <= 2) caution.push("it's your first dog: expect patience with training");
  if (b.good_with_children >= 4) good.push('you have kids at home');
  if (b.good_with_children <= 2) caution.push('you have young children');
  if (b.shedding <= 2) good.push('you prefer a dog that barely sheds');
  if (b.shedding >= 4) caution.push('someone at home has allergies');
  if (b.grooming >= 4) caution.push("you don't have time for regular grooming");
  if (b.barking >= 4) caution.push('you live with thin walls or close neighbors');
  if (b.barking <= 2) good.push('you need a quiet dog');
  if (b.size === 'Small' && b.energy <= 3) good.push('you live in an apartment');
  if ((b.size === 'Large' || b.size === 'Giant') && b.energy >= 3) caution.push('you live in a small apartment');
  if (b.protectiveness >= 4) good.push('you want a dog that alerts you to visitors');
  return { good: good.slice(0, 4), caution: caution.slice(0, 4) };
};

// Practical next steps based on a breed's traits.
export const nextSteps = (rawBreed) => {
  const b = withTraits(rawBreed);
  const steps = [];
  if (b.energy >= 4) steps.push(`Plan for 1–2 hours of exercise a day. A ${b.name} without an outlet gets bored, and a bored dog chews.`);
  if (b.trainability <= 3) steps.push('Book a basic obedience class in the first month, while habits are still forming.');
  else steps.push('Start short daily training sessions early. This breed picks things up quickly.');
  if (b.grooming >= 4) steps.push('Find a groomer and budget for a visit every 6–8 weeks.');
  if (b.shedding >= 4) steps.push('Get a deshedding brush and brush outside a few times a week.');
  if (b.barking >= 4) steps.push('Teach a "quiet" cue early, and give your neighbors a heads-up.');
  steps.push('Schedule a vet visit in the first week, and ask about breed-specific health screening.');
  return steps.slice(0, 4);
};

// One-sentence summary for search results and link previews.
export const breedDescription = (rawBreed) => {
  const b = withTraits(rawBreed);
  const level = (v, low, mid, high) => (v <= 2 ? low : v >= 4 ? high : mid);
  const parts = [
    `${level(b.energy, 'calm', 'moderately active', 'high-energy')}`,
    `${level(b.shedding, 'sheds little', 'sheds moderately', 'sheds a lot')}`,
    `${level(b.good_with_children, 'best with older kids', 'fine with kids', 'great with kids')}`,
  ];
  const kind = [b.size?.toLowerCase(), b.breed_group ? `${b.breed_group.toLowerCase()} breed` : 'breed'].filter(Boolean).join(' ');
  return `The ${b.name} is a ${kind}: ${parts.join(', ')}. See its traits, who it suits, and how well it matches your home.`;
};
