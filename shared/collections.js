// Topic pages ("Best dogs for apartments"). Each one runs the regular matching
// engine with a preset set of answers, so the explanations match the quiz.
export const BASE_ANSWERS = {
  home: 'house_small',
  activity: 'moderate',
  experience: 'experienced',
  kids: 'none',
  dogs: 'no',
  allergies: 'fine',
  grooming: 'lots',
  noise: 'any',
  size: 'any',
  role: 'any',
};

export const COLLECTIONS = [
  {
    slug: 'apartments',
    title: 'Best dog breeds for apartments',
    short: 'For apartments',
    intro:
      'Apartment dogs need to be comfortable in a small space, happy with a couple of walks a day, and quiet enough for shared walls. These breeds fit that life best.',
    answers: { home: 'apartment', noise: 'quiet', activity: 'moderate' },
  },
  {
    slug: 'allergies',
    title: 'Low-shedding dog breeds for people with allergies',
    short: 'For allergies',
    intro:
      'No dog is completely allergy-free, but breeds that shed very little leave less hair and dander around the house. Spend time with a dog before you commit if anyone at home is allergic.',
    answers: { allergies: 'allergic' },
  },
  {
    slug: 'first-time-owners',
    title: 'Best dog breeds for first-time owners',
    short: 'For first-time owners',
    intro:
      'A first dog should be eager to learn, forgiving of beginner mistakes, and not too much to handle. These breeds are known for being easy to train and easy to live with.',
    answers: { experience: 'first' },
  },
  {
    slug: 'families-with-young-kids',
    title: 'Best dog breeds for families with young children',
    short: 'For families with kids',
    intro:
      'Families with small children need a patient, gentle dog that tolerates noise and grabby hands. These breeds have the best track record with kids. Always supervise dogs and young children together.',
    answers: { kids: 'young' },
  },
  {
    slug: 'quiet',
    title: 'Quiet dog breeds that rarely bark',
    short: 'Quiet breeds',
    intro:
      'If you have close neighbors, thin walls or a sleeping baby, a quiet breed makes life easier. These dogs are known for barking little.',
    answers: { noise: 'quiet' },
  },
  {
    slug: 'active-owners',
    title: 'Best dog breeds for runners and active owners',
    short: 'For active owners',
    intro:
      'If you run, hike or spend hours outdoors, you want a dog with the energy to join you. These breeds thrive on lots of exercise.',
    answers: { activity: 'very_high', home: 'house_large' },
  },
  {
    slug: 'low-maintenance',
    title: 'Low-maintenance dog breeds',
    short: 'Low-maintenance',
    intro:
      'Short on time? These breeds need little grooming and are content with modest daily exercise.',
    answers: { grooming: 'minimal', activity: 'low' },
  },
  {
    slug: 'watchdogs',
    title: 'Best watchdog breeds',
    short: 'Watchdogs',
    intro:
      'Watchdogs are alert and will let you know when someone comes to the door. These breeds are naturally protective of their home and family.',
    answers: { role: 'watchdog', activity: 'high' },
  },
];

export const COLLECTION_SIZE = 15;

export const collectionAnswers = (collection) => ({ ...BASE_ANSWERS, ...collection.answers });

export const findCollection = (slug) => COLLECTIONS.find((c) => c.slug === slug);
