import { describe, expect, it } from 'vitest';
import { rankBreeds, scoreBreed, withTraits } from './matching';

// Hand-made breeds with known traits.
const breed = (name, size, t) => ({
  id: name,
  name,
  size,
  energy: 3,
  shedding: 3,
  grooming: 2,
  barking: 3,
  good_with_children: 4,
  good_with_other_dogs: 4,
  good_with_strangers: 4,
  trainability: 4,
  protectiveness: 3,
  ...t,
});

const BREEDS = [
  breed('Couch Potato', 'Small', { energy: 1, shedding: 1, barking: 1, good_with_children: 5 }),
  breed('Marathoner', 'Medium', { energy: 5, trainability: 5 }),
  breed('Fluffy Shedder', 'Medium', { shedding: 5 }),
  breed('Big Guard', 'Giant', { energy: 4, protectiveness: 5, good_with_strangers: 2 }),
  breed('Yappy', 'Small', { barking: 5, good_with_children: 2 }),
  breed('Stubborn', 'Medium', { trainability: 1 }),
];

const base = {
  home: 'house_large',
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

const top = (answers) => rankBreeds(BREEDS, { ...base, ...answers }, 1)[0].name;
const rankOf = (name, answers) => rankBreeds(BREEDS, { ...base, ...answers }, BREEDS.length).findIndex((b) => b.name === name);

describe('matching', () => {
  it('scores between 0 and 100', () => {
    for (const b of BREEDS) {
      const { score } = scoreBreed(b, base);
      expect(score).toBeGreaterThanOrEqual(0);
      expect(score).toBeLessThanOrEqual(100);
    }
  });

  it('ranks low shedders above heavy shedders when someone has allergies', () => {
    expect(top({ allergies: 'allergic' })).toBe('Couch Potato');
    expect(scoreBreed(BREEDS[2], { ...base, allergies: 'allergic' }).score).toBeLessThan(50);
  });

  it('flags shedding as a concern for allergies', () => {
    expect(scoreBreed(BREEDS[2], { ...base, allergies: 'allergic' }).concerns.join(' ')).toMatch(/allergies/);
  });

  it('matches very active owners with high-energy breeds', () => {
    expect(top({ activity: 'very_high' })).toBe('Marathoner');
  });

  it('matches a quiet apartment with a calm, quiet, small breed', () => {
    expect(top({ home: 'apartment', activity: 'low', noise: 'quiet' })).toBe('Couch Potato');
  });

  it('never ranks a breed that is poor with kids first for families with young children', () => {
    expect(top({ kids: 'young' })).not.toBe('Yappy');
    expect(rankOf('Yappy', { kids: 'young' })).toBeGreaterThan(2);
  });

  it('prefers the watchdog when one is asked for', () => {
    expect(top({ role: 'watchdog', activity: 'high' })).toBe('Big Guard');
  });

  it('penalizes stubborn breeds for first-time owners', () => {
    const first = scoreBreed(BREEDS[5], { ...base, experience: 'first' }).score;
    const expert = scoreBreed(BREEDS[5], { ...base, experience: 'experienced' }).score;
    expect(first).toBeLessThan(expert);
  });

  it('gives every top match at least one reason', () => {
    const [match] = rankBreeds(BREEDS, base, 1);
    expect(match.reasons.length).toBeGreaterThan(0);
  });

  it('estimates traits for rows without ratings', () => {
    const old = withTraits({ name: 'Old Row', temperament: 'Calm, Gentle', breed_group: 'Toy', weight: '3 - 5' });
    expect(old.size).toBe('Small');
    expect(old.energy).toBeGreaterThanOrEqual(1);
    expect(old.traits_source).toBe('estimated');
  });
});
