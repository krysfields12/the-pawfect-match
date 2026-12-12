// URL-friendly breed names: "Poodle (Standard)" -> "poodle-standard"
export const slugify = (name = '') =>
  name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

export const breedPath = (breed) => `/breeds/${breed.slug || breed.id}`;

// Gives every breed a unique slug (data exported before slugs existed has none).
export const ensureSlugs = (breeds) => {
  const used = new Set(breeds.map((b) => b.slug).filter(Boolean));
  return breeds.map((b) => {
    if (b.slug) return b;
    let slug = slugify(b.name) || String(b.id);
    if (used.has(slug)) slug = `${slug}-${b.id}`;
    used.add(slug);
    return { ...b, slug };
  });
};
