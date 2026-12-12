// Quiz questions. Each answer value is stored in the results URL, so results can be shared.
export const QUESTIONS = [
  {
    id: 'home',
    question: 'Where will your dog live?',
    options: [
      { value: 'apartment', label: 'Apartment or condo', summary: 'apartment living', hint: 'Shared walls, no private yard' },
      { value: 'house_small', label: 'House with a small yard', summary: 'a small yard' },
      { value: 'house_large', label: 'House with a big yard', summary: 'a big yard' },
      { value: 'rural', label: 'Farm or lots of land', summary: 'lots of land' },
    ],
  },
  {
    id: 'climate',
    optional: true, // added later; older shared links don't have it
    question: 'What are summers and winters like where you live?',
    options: [
      { value: 'hot', label: 'Hot summers', hint: 'Often above 85°F (30°C)', summary: 'a hot climate' },
      { value: 'mild', label: 'Mild most of the year' },
      { value: 'cold', label: 'Cold, snowy winters', summary: 'a cold climate' },
    ],
  },
  {
    id: 'activity',
    question: 'How much exercise can you give a dog each day?',
    options: [
      { value: 'low', label: 'Under 30 minutes', summary: 'under 30 minutes of exercise a day', hint: 'A couple of short walks' },
      { value: 'moderate', label: '30 to 60 minutes', summary: 'up to an hour of exercise a day', hint: 'A good walk and some play' },
      { value: 'high', label: '1 to 2 hours', summary: '1–2 hours of exercise a day', hint: 'Long walks, fetch, the dog park' },
      { value: 'very_high', label: 'More than 2 hours', summary: '2+ hours of exercise a day', hint: 'Running, hiking, dog sports' },
    ],
  },
  {
    id: 'experience',
    question: 'How much experience do you have with dogs?',
    options: [
      { value: 'first', label: 'This would be my first dog', summary: 'first-time owner' },
      { value: 'some', label: 'I grew up with dogs', summary: 'some dog experience' },
      { value: 'experienced', label: "I've raised and trained dogs myself", summary: 'experienced owner' },
    ],
  },
  {
    id: 'kids',
    question: 'Are there children in your home?',
    options: [
      { value: 'none', label: 'No children' },
      { value: 'older', label: 'Yes, 6 or older', summary: 'kids 6 and up' },
      { value: 'young', label: 'Yes, under 6', summary: 'kids under 6' },
    ],
  },
  {
    id: 'dogs',
    question: 'Will your new dog live with other dogs?',
    options: [
      { value: 'yes', label: 'Yes, I already have a dog', summary: 'another dog at home' },
      { value: 'later', label: 'Maybe later', summary: 'maybe another dog later' },
      { value: 'no', label: 'No, just one dog' },
    ],
  },
  {
    id: 'allergies',
    question: 'How do you feel about dog hair?',
    options: [
      { value: 'allergic', label: 'Someone at home has allergies', summary: 'allergies at home', hint: 'Low-shedding breeds only' },
      { value: 'prefer_less', label: "I'd rather not vacuum every day", summary: 'low shedding preferred' },
      { value: 'fine', label: "Hair everywhere doesn't bother me" },
    ],
  },
  {
    id: 'grooming',
    question: 'How much time can you spend on grooming?',
    options: [
      { value: 'minimal', label: 'As little as possible', summary: 'minimal grooming' },
      { value: 'weekly', label: 'A brush once or twice a week', summary: 'weekly brushing' },
      { value: 'lots', label: "I'll brush often or pay a groomer" },
    ],
  },
  {
    id: 'noise',
    question: 'How much barking can your home handle?',
    options: [
      { value: 'quiet', label: 'It needs to be quiet', summary: 'a quiet home', hint: 'Thin walls, close neighbors, a sleeping baby' },
      { value: 'some', label: 'Some barking is fine', summary: 'some barking is OK' },
      { value: 'any', label: "Barking doesn't bother me" },
    ],
  },
  {
    id: 'size',
    question: 'Do you have a size in mind?',
    options: [
      { value: 'Small', label: 'Small', summary: 'a small dog', hint: 'Under 10 kg (22 lb)' },
      { value: 'Medium', label: 'Medium', summary: 'a medium dog', hint: '10–25 kg (22–55 lb)' },
      { value: 'Large', label: 'Large', summary: 'a large dog', hint: 'Over 25 kg (55 lb)' },
      { value: 'any', label: 'No preference' },
    ],
  },
  {
    id: 'role',
    question: 'How should your dog act around strangers?',
    options: [
      { value: 'watchdog', label: 'Alert me when someone comes by', summary: 'a watchdog' },
      { value: 'friendly', label: 'Greet everyone like a friend', summary: 'friendly with strangers' },
      { value: 'any', label: 'No preference' },
    ],
  },
];

export const QUESTION_IDS = QUESTIONS.map((q) => q.id);
const REQUIRED_IDS = QUESTIONS.filter((q) => !q.optional).map((q) => q.id);

// Answers that can be marked as must-haves (a "no preference" answer can't be).
const NEUTRAL = new Set(['any', 'none', 'no', 'fine', 'lots', 'mild', 'experienced', 'house_large', 'rural']);
export const mustHaveCandidates = (answers) =>
  QUESTIONS.filter((q) => answers[q.id] && !NEUTRAL.has(answers[q.id])).map((q) => ({
    id: q.id,
    label: q.options.find((o) => o.value === answers[q.id])?.summary || q.options.find((o) => o.value === answers[q.id])?.label,
  }));

export const answersFromParams = (params) => {
  const answers = {};
  for (const q of QUESTIONS) {
    const v = params.get(q.id);
    if (v && q.options.some((o) => o.value === v)) answers[q.id] = v;
  }
  const must = (params.get('must') || '').split(',').filter((id) => answers[id]);
  if (must.length) answers.must = must;
  return answers;
};

export const isComplete = (answers) => REQUIRED_IDS.every((id) => answers[id]);

export const answersToQuery = (answers) => {
  const params = new URLSearchParams(QUESTION_IDS.filter((id) => answers[id]).map((id) => [id, answers[id]]));
  if (answers.must?.length) params.set('must', answers.must.join(','));
  return params.toString();
};
