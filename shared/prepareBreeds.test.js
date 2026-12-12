import { describe, expect, it } from 'vitest';
import { normalizeGroup, prepareBreeds } from './prepareBreeds.js';

describe('prepareBreeds', () => {
  it('folds kennel-club group names into a few groups', () => {
    expect(normalizeGroup('Scenthound')).toBe('Hound');
    expect(normalizeGroup('Pastoral/Herding')).toBe('Herding');
    expect(normalizeGroup('Spitz and Primitive Types')).toBe('Spitz and primitive');
    expect(normalizeGroup('Unknown')).toBe(null);
  });

  it('gives the same result when run twice', () => {
    const rows = [
      { id: 1, name: 'Goldendoodle', breed_group: 'Mixed', weight: '20 - 35' },
      { id: 2, name: 'Akita', breed_group: 'Spitz', weight: '32 - 59', energy: 3, traits_source: 'api-ninjas' },
    ];
    const once = prepareBreeds(rows);
    expect(prepareBreeds(once)).toEqual(once);
  });

  it('keeps one copy of a duplicate breed, preferring real ratings', () => {
    const out = prepareBreeds([
      { id: 1, name: 'Caucasian Shepherd Dog', weight: '45 - 70' },
      { id: 2, name: 'Caucasian Shepherd Dog', weight: '45 - 70', energy: 3, traits_source: 'api-ninjas' },
    ]);
    expect(out).toHaveLength(1);
    expect(out[0].id).toBe(2);
  });

  it('marks rated breeds and well-known mixes common, other estimated breeds rare', () => {
    const out = prepareBreeds([
      { id: 1, name: 'Beagle', energy: 4, traits_source: 'api-ninjas', weight: '9 - 11' },
      { id: 2, name: 'American Pit Bull Terrier', weight: '14 - 27' },
      { id: 3, name: 'Aidi', weight: '23 - 25' },
    ]);
    const common = Object.fromEntries(out.map((b) => [b.name, b.common]));
    expect(common).toEqual({ Beagle: true, 'American Pit Bull Terrier': true, Aidi: false });
  });

  it('estimates doodles as low-shedding, high-grooming', () => {
    const [doodle] = prepareBreeds([{ id: 1, name: 'Goldendoodle', weight: '20 - 35' }]);
    expect(doodle.shedding).toBeLessThanOrEqual(2);
    expect(doodle.grooming).toBeGreaterThanOrEqual(4);
  });
});
