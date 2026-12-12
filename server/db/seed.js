// Seeds dog_breeds from The Dog API, plus 1–5 trait ratings from API Ninjas.
// Usage: npm run seed
// Env: DOG_API_KEY (required), NINJAS_API_KEY (optional but recommended)
import axios from 'axios';
import pool from './index.js';
import { TRAIT_KEYS, getSizeCategory, estimateTraits, fetchNinjaTraits } from './traits.js';

const DOG_API_KEY = process.env.DOG_API_KEY;
const NINJAS_API_KEY = process.env.NINJAS_API_KEY;

if (!DOG_API_KEY) {
  throw new Error('Missing DOG_API_KEY env variable');
}

const ensureColumns = async () => {
  const traitColumns = TRAIT_KEYS.map((k) => `ADD COLUMN IF NOT EXISTS ${k} SMALLINT`).join(',\n  ');
  await pool.query(`
    ALTER TABLE dog_breeds
      ${traitColumns},
      ADD COLUMN IF NOT EXISTS traits_source TEXT
  `);
};

const seedDogBreeds = async () => {
  try {
    await ensureColumns();

    if (!NINJAS_API_KEY) {
      console.warn('NINJAS_API_KEY not set: all trait ratings will be estimated from temperament.');
    }

    const response = await axios.get('https://api.thedogapi.com/v1/breeds', {
      headers: { 'x-api-key': DOG_API_KEY },
    });
    const breeds = response.data;
    console.log(`Fetched ${breeds.length} breeds from The Dog API.`);

    await pool.query('DELETE FROM dog_breeds');

    let fromNinjas = 0;
    for (const breed of breeds) {
      const { id: api_id, name, image, temperament, life_span, weight, height, breed_group, bred_for, origin } = breed;

      const size = getSizeCategory(weight?.metric);
      const estimated = estimateTraits({ name, temperament, breed_group, size });

      let traits = estimated;
      let traits_source = 'estimated';
      if (NINJAS_API_KEY) {
        const ninja = await fetchNinjaTraits(axios, NINJAS_API_KEY, name);
        if (ninja) {
          traits = { ...estimated, ...ninja };
          traits_source = 'api-ninjas';
          fromNinjas++;
        }
      }

      const columns = [
        'api_id', 'name', 'image_url', 'temperament', 'life_span', 'weight', 'height',
        'breed_group', 'bred_for', 'origin', 'size', ...TRAIT_KEYS, 'traits_source',
      ];
      const values = [
        api_id,
        name,
        image?.url || (breed.reference_image_id ? `https://cdn2.thedogapi.com/images/${breed.reference_image_id}.jpg` : null),
        temperament || null,
        life_span || null,
        weight?.metric || null,
        height?.metric || null,
        breed_group || null,
        bred_for || null,
        origin || null,
        size,
        ...TRAIT_KEYS.map((k) => traits[k]),
        traits_source,
      ];
      const placeholders = values.map((_, i) => `$${i + 1}`).join(', ');

      await pool.query(`INSERT INTO dog_breeds (${columns.join(', ')}) VALUES (${placeholders})`, values);
    }

    console.log(`Seeded ${breeds.length} breeds (${fromNinjas} with API Ninjas ratings, ${breeds.length - fromNinjas} estimated).`);
  } catch (err) {
    console.error('Error seeding dog breeds:', err);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
};

seedDogBreeds();
