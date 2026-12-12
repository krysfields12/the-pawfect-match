// Connects topic lists ("Best dogs for apartments") to quiz answers and breeds.
// Plain JS so the prerender script can use it too.
import { rankBreeds } from './matching.js';
import { COLLECTIONS, COLLECTION_SIZE, collectionAnswers, findCollection } from '../../shared/collections.js';

const commonOnly = (breeds) => breeds.filter((b) => b.common !== false);

// Top breeds for one list, from the common breeds only.
export const topicBreeds = (collection, breeds) =>
  rankBreeds(commonOnly(breeds), collectionAnswers(collection), COLLECTION_SIZE);

// Lists that match what someone told the quiz, most relevant first.
export const topicsForAnswers = (answers) => {
  const slugs = [];
  if (answers.home === 'apartment') slugs.push('apartments');
  if (answers.allergies === 'allergic' || answers.allergies === 'prefer_less') slugs.push('allergies');
  if (answers.kids === 'young') slugs.push('families-with-young-kids');
  if (answers.experience === 'first') slugs.push('first-time-owners');
  if (answers.noise === 'quiet') slugs.push('quiet');
  if (answers.activity === 'very_high' || answers.activity === 'high') slugs.push('active-owners');
  if (answers.grooming === 'minimal' || answers.activity === 'low') slugs.push('low-maintenance');
  if (answers.role === 'watchdog') slugs.push('watchdogs');
  return slugs.map(findCollection).filter(Boolean).slice(0, 4);
};

// Every list a breed appears on, computed once per breed list.
export const topicsByBreed = (breeds) => {
  const map = new Map();
  for (const c of COLLECTIONS) {
    for (const b of topicBreeds(c, breeds)) {
      const key = String(b.id);
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(c);
    }
  }
  return map;
};
