// Writes public/data/breeds.json from the database, so the deployed site can
// show breeds instantly without waiting on the API server.
// Usage: npm run export-breeds   (also runs automatically after npm run seed)
import { writeFile, mkdir } from 'fs/promises';
import { dirname, resolve } from 'path';
import { fileURLToPath } from 'url';
import pool from '../db/index.js';
import { prepareBreeds, toPublic } from '../../shared/prepareBreeds.js';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const outFile = resolve(root, 'public/data/breeds.json');

try {
  const { rows } = await pool.query('SELECT * FROM dog_breeds');
  const breeds = prepareBreeds(rows).map(toPublic);
  const common = breeds.filter((b) => b.common).length;
  await mkdir(dirname(outFile), { recursive: true });
  await writeFile(outFile, JSON.stringify({ generatedAt: new Date().toISOString(), breeds }));
  console.log(`Wrote ${breeds.length} breeds (${common} common, ${breeds.length - common} rare) to public/data/breeds.json`);
  console.log('Commit that file and push to update the live site.');
} catch (err) {
  console.error('Export failed:', err.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
