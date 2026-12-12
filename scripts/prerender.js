// Runs after `vite build`. Writes a real HTML page for every breed and topic,
// so search engines and link previews see content without running JavaScript.
// The React app takes over as soon as it loads.
//
//   dist/index.html                  home page (with content)
//   dist/app.html                    empty app shell, used for every other route
//   dist/breeds/index.html           all common breeds
//   dist/breeds/<slug>/index.html    one per breed
//   dist/best-dogs/index.html        list of topics
//   dist/best-dogs/<topic>/index.html
//   dist/about/index.html, dist/privacy/index.html
//   dist/sitemap.xml, dist/robots.txt
import { readFile, writeFile, mkdir, copyFile } from 'fs/promises';
import { dirname, resolve } from 'path';
import { fileURLToPath } from 'url';
import { TRAIT_LABELS, breedDescription, fitNotes } from '../src/lib/matching.js';
import { COLLECTIONS } from '../shared/collections.js';
import { topicBreeds, topicsByBreed } from '../src/lib/topics.js';
import { prepareBreeds } from '../shared/prepareBreeds.js';
import { INFO_PAGES } from '../shared/infoPages.js';
import { CONTACT_EMAIL } from '../shared/contact.js';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dist = resolve(root, 'dist');

const SITE_URL = (
  process.env.SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL && `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`) ||
  'https://breedandme.com'
).replace(/\/$/, '');

const esc = (s = '') =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const traitWord = (key, v) => (v <= 2 ? TRAIT_LABELS[key].low : v >= 4 ? TRAIT_LABELS[key].high : 'Moderate');

// ---------- page shell ----------

const header = `<header class="site-header"><nav class="nav" aria-label="Main">
<a href="/" class="nav-logo"><span class="nav-logo-tag" aria-hidden="true"></span>Breed &amp; Me</a>
<div class="nav-links"><a href="/breeds">Breeds</a><a href="/best-dogs">Breed lists</a><a href="/quiz" class="btn btn-primary btn-sm nav-cta">Take the quiz</a></div>
</nav></header>`;

const footer = `<footer class="site-footer"><div class="site-footer-inner">
<p>Breed &amp; Me helps you find a breed that fits your life before you meet your dog. Every dog is an individual, so spend time with one before you bring it home.</p>
<p class="footer-contact">Questions, ideas or a breed we got wrong? <a href="mailto:hello@breedandme.com">hello@breedandme.com</a></p>
<nav aria-label="Footer"><a href="/breeds">Breeds</a><a href="/quiz">Quiz</a><a href="/best-dogs">Breed lists</a><a href="/about">About</a><a href="/privacy">Privacy</a></nav>
</div></footer>`;

const render = (template, { path, title, description, image, body, jsonLd, noindex }) => {
  const url = `${SITE_URL}${path}`;
  const fullTitle = title ? `${title} | Breed & Me` : 'Breed & Me: find a dog breed that fits your life';
  const head = [
    `<title>${esc(fullTitle)}</title>`,
    `<meta name="description" content="${esc(description)}" />`,
    noindex ? '<meta name="robots" content="noindex" />' : `<link rel="canonical" href="${esc(url)}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="Breed &amp; Me" />`,
    `<meta property="og:title" content="${esc(title || 'Breed & Me')}" />`,
    `<meta property="og:description" content="${esc(description)}" />`,
    `<meta property="og:url" content="${esc(url)}" />`,
    image ? `<meta property="og:image" content="${esc(image)}" />` : '',
    `<meta name="twitter:card" content="${image ? 'summary_large_image' : 'summary'}" />`,
    jsonLd ? `<script type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, '\\u003c')}</script>` : '',
  ]
    .filter(Boolean)
    .join('\n    ');

  return template
    .replace(/<title>[\s\S]*?<\/title>/, '')
    .replace(/<meta name="description"[^>]*>/, '')
    .replace('</head>', `    ${head}\n  </head>`)
    .replace('<div id="root"></div>', `<div id="root">${header}<main id="main">${body}</main>${footer}</div>`);
};

const write = async (path, html) => {
  const file = resolve(dist, `.${path}`, path.endsWith('.html') || path.endsWith('.xml') || path.endsWith('.txt') ? '' : 'index.html');
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, html);
};

const breadcrumbs = (items) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: items.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: `${SITE_URL}${path}` })),
});

// ---------- page bodies ----------

const breedLink = (b) => `<a href="/breeds/${b.slug}">${esc(b.name)}</a>`;

const breedBody = (b, related, topics = []) => {
  const { good, caution } = fitNotes(b);
  const temperament = (b.temperament || '').split(',').map((t) => t.trim()).filter(Boolean);
  const facts = [
    ['Size', b.size],
    ['Group', b.breed_group],
    ['Weight', b.weight && `${b.weight} kg`],
    ['Height', b.height && `${b.height} cm`],
    ['Life span', b.life_span],
    ['Origin', b.origin],
  ].filter(([, v]) => v);

  return `<div class="page profile">
<a href="/breeds" class="back-link">Back to all breeds</a>
<div class="profile-top">
${b.image_url ? `<img class="breed-photo profile-photo" src="${esc(b.image_url)}" alt="A ${esc(b.name)}" />` : ''}
<div class="kennel profile-card">
<h1>${esc(b.name)}</h1>
${b.bred_for ? `<p class="profile-bred">Originally bred for ${esc(b.bred_for.toLowerCase())}.</p>` : ''}
${b.common === false ? '<p class="rare-note small">A rare breed. It can be hard to find in the US, so expect waitlists or importing.</p>' : ''}
${temperament.length ? `<ul class="tags" aria-label="Temperament">${temperament.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}
<dl class="facts">${facts.map(([k, v]) => `<div class="fact"><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
</div>
</div>
<p class="your-match-prompt"><a href="/quiz">Take the 2-minute quiz</a> to see how well a ${esc(b.name)} matches your home.</p>
<div class="profile-grid">
<section><h2 class="h3">Personality and care</h2><ul class="meters">
${Object.keys(TRAIT_LABELS)
  .filter((k) => b[k])
  .map((k) => `<li class="meter"><span class="meter-name">${TRAIT_LABELS[k].label}</span><span class="meter-word">${b[k]} out of 5: ${esc(traitWord(k, b[k]))}</span></li>`)
  .join('\n')}
</ul>
${b.traits_source === 'estimated' ? '<p class="small muted note">These ratings are estimated from the breed\'s temperament, so treat them as a rough guide.</p>' : ''}
</section>
<section><h2 class="h3">Is a ${esc(b.name)} right for you?</h2>
${good.length ? `<h3 class="h4">A good fit if</h3><ul class="check-list">${good.map((g) => `<li>${esc(g)}</li>`).join('')}</ul>` : ''}
${caution.length ? `<h3 class="h4 spaced">Think twice if</h3><ul class="caution-list">${caution.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>` : ''}
</section>
</div>
${topics.length ? `<section class="related-topics"><h2 class="h3">The ${esc(b.name)} makes these lists</h2><ul class="topic-links">${topics.map((c) => `<li><a href="/best-dogs/${c.slug}">${esc(c.title)}</a></li>`).join('')}</ul></section>` : ''}
${related.length ? `<section><h2 class="h3">Similar breeds</h2><ul class="topic-links">${related.map((r) => `<li>${breedLink(r)}</li>`).join('')}</ul></section>` : ''}
</div>`;
};

const collectionBody = (c, ranked) => `<div class="page collection">
<header class="page-head"><h1>${esc(c.title)}</h1><p>${esc(c.intro)}</p>
<p class="small muted">Ranked by Breed &amp; Me from each breed's ratings for energy, shedding, barking, trainability and more. <a href="/quiz">Take the quiz</a> for a list based on your own home.</p></header>
<ol class="match-list collection-list">
${ranked
  .map(
    (b, i) => `<li class="match-row">
${b.image_url ? `<img class="breed-photo match-row-photo" src="${esc(b.image_url)}" alt="A ${esc(b.name)}" loading="lazy" />` : '<span></span>'}
<div class="match-row-body"><h2 class="h4"><span class="collection-rank">${i + 1}.</span> ${breedLink(b)}</h2>
<p class="small muted">${esc([b.size, b.breed_group].filter(Boolean).join(', '))}</p>
${b.reasons.length ? `<p class="small"><span class="fit-good">Why:</span> ${esc(b.reasons.join('. '))}.</p>` : ''}
${b.concerns[0] ? `<p class="small"><span class="fit-warn">Keep in mind:</span> ${esc(b.concerns[0])}.</p>` : ''}
</div></li>`
  )
  .join('\n')}
</ol>
<section class="collection-more"><h2 class="h3">More breed lists</h2><ul class="topic-links">
${COLLECTIONS.filter((x) => x.slug !== c.slug).map((x) => `<li><a href="/best-dogs/${x.slug}">${esc(x.short)}</a></li>`).join('')}
</ul></section>
</div>`;

// ---------- build ----------

const main = async () => {
  // Every route without its own page falls back to this empty shell (see vercel.json).
  // Created first so the site works even if the breed data is missing.
  await copyFile(resolve(dist, 'index.html'), resolve(dist, 'app.html'));
  const template = await readFile(resolve(dist, 'app.html'), 'utf8');

  // About and Privacy pages don't depend on breed data.
  const mailLink = `<a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a>`;
  for (const page of INFO_PAGES) {
    const sections = page.sections
      .map((s) => `<section${s.id ? ` id="${s.id}"` : ''}>${s.heading ? `<h2 class="h3">${esc(s.heading)}</h2>` : ''}${s.paras
        .map((p) => `<p>${esc(p).split(CONTACT_EMAIL).join(mailLink)}</p>`)
        .join('')}</section>`)
      .join('\n');
    await write(`/${page.slug}`, render(template, {
      path: `/${page.slug}`,
      title: page.title,
      description: page.description,
      body: `<div class="page page-narrow info-page"><header class="page-head"><h1>${esc(page.title)}</h1>${page.updated ? `<p class="small muted">Last updated ${esc(page.updated)}</p>` : ''}</header>
${sections}
<p class="info-cta"><a href="/quiz" class="btn btn-primary">Take the quiz</a></p></div>`,
    }));
  }

  let data;
  try {
    data = JSON.parse(await readFile(resolve(dist, 'data/breeds.json'), 'utf8'));
  } catch {
    console.warn('prerender: no dist/data/breeds.json (run `npm run export-breeds`). Skipping static pages.');
    return;
  }

  const breeds = prepareBreeds(data.breeds);
  const common = breeds.filter((b) => b.common !== false);

  // Breed pages
  const featured = topicsByBreed(breeds);
  for (const b of breeds) {
    const related = common
      .filter((r) => r.id !== b.id && r.breed_group && r.breed_group === b.breed_group && r.size === b.size)
      .slice(0, 6);
    await write(`/breeds/${b.slug}`, render(template, {
      path: `/breeds/${b.slug}`,
      title: `${b.name}: personality, care and fit`,
      description: breedDescription(b),
      image: b.image_url,
      body: breedBody(b, related, featured.get(String(b.id)) || []),
      jsonLd: breadcrumbs([['Breeds', '/breeds'], [b.name, `/breeds/${b.slug}`]]),
    }));
  }

  // Share pages: /match/<slug>?answers shows a preview of the top match, then the app opens the results.
  for (const b of breeds) {
    await write(`/match/${b.slug}`, render(template, {
      path: `/match/${b.slug}`,
      title: `My dog breed match: the ${b.name}`,
      description: `I took the Breed & Me quiz and the ${b.name} came out on top. Take the 2-minute quiz to find the breed that fits your life.`,
      image: b.image_url,
      noindex: true,
      body: `<div class="page page-narrow"><div class="empty-state"><h1 class="h2">Matched with the ${esc(b.name)}</h1>
<p class="muted">Opening the full results…</p>
<p><a href="/quiz" class="btn btn-primary">Take the quiz yourself</a> <a href="/breeds/${b.slug}" class="btn btn-secondary">About the ${esc(b.name)}</a></p></div></div>`,
    }));
  }

  // All breeds
  const groups = [...new Set(common.map((b) => b.breed_group || 'Other'))].sort();
  await write('/breeds', render(template, {
    path: '/breeds',
    title: 'Dog breeds',
    description: `Browse ${common.length} dog breeds with 1–5 ratings for energy, shedding, barking, trainability and more.`,
    body: `<div class="page"><header class="page-head"><h1>Dog breeds</h1><p>Search by name or personality, or narrow the list to what matters for your home.</p></header>
${groups
  .map(
    (g) => `<section><h2 class="h3">${esc(g)}</h2><ul class="topic-links">${common
      .filter((b) => (b.breed_group || 'Other') === g)
      .map((b) => `<li>${breedLink(b)}</li>`)
      .join('')}</ul></section>`
  )
  .join('\n')}</div>`,
  }));

  // Topic pages
  for (const c of COLLECTIONS) {
    const ranked = topicBreeds(c, breeds);
    await write(`/best-dogs/${c.slug}`, render(template, {
      path: `/best-dogs/${c.slug}`,
      title: c.title,
      description: c.intro,
      image: ranked[0]?.image_url,
      body: collectionBody(c, ranked),
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        name: c.title,
        itemListElement: ranked.map((b, i) => ({ '@type': 'ListItem', position: i + 1, name: b.name, url: `${SITE_URL}/breeds/${b.slug}` })),
      },
    }));
  }

  await write('/best-dogs', render(template, {
    path: '/best-dogs',
    title: 'Best dog breeds for every kind of home',
    description: 'Lists of the best dog breeds for apartments, allergies, first-time owners, families, quiet homes, active owners and more.',
    body: `<div class="page page-narrow"><header class="page-head"><h1>Best dog breeds for every kind of home</h1><p>Start with the list closest to your situation, or take the quiz for a list made for you.</p></header>
<ul class="collection-index">${COLLECTIONS.map((c) => `<li><a href="/best-dogs/${c.slug}" class="h4">${esc(c.title)}</a><p class="small muted">${esc(c.intro)}</p></li>`).join('')}</ul></div>`,
  }));

  // Home page with real content
  await writeFile(resolve(dist, 'index.html'), render(template, {
    path: '/',
    description: 'Answer 10 quick questions and get matched with dog breeds that fit your home, schedule and family, with a clear reason for every match.',
    body: `<section class="hero"><div class="hero-copy"><h1>Find the dog that fits the life you actually have.</h1>
<p class="hero-lede">Answer 10 quick questions about your home, your schedule and your patience for dog hair. We'll match you with breeds that fit, and tell you why.</p>
<div class="hero-actions"><a href="/quiz" class="btn btn-primary">Take the 2-minute quiz</a><a href="/breeds" class="btn btn-secondary">Browse breeds</a></div></div></section>
<section class="page topics"><h2>Not ready for the quiz?</h2><p class="muted">Start with a list of breeds that suit a home like yours.</p>
<ul class="topic-links">${COLLECTIONS.map((c) => `<li><a href="/best-dogs/${c.slug}">${esc(c.short)}</a></li>`).join('')}</ul></section>`,
  }));

  // Sitemap and robots
  const today = (data.generatedAt || new Date().toISOString()).slice(0, 10);
  const paths = ['/', '/quiz', '/breeds', '/best-dogs', ...INFO_PAGES.map((p) => `/${p.slug}`), ...COLLECTIONS.map((c) => `/best-dogs/${c.slug}`), ...common.map((b) => `/breeds/${b.slug}`)];
  await write('/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map((p) => `  <url><loc>${SITE_URL}${p}</loc><lastmod>${today}</lastmod></url>`).join('\n')}
</urlset>
`);
  await write('/robots.txt', `User-agent: *
Disallow: /admin
Disallow: /account
Disallow: /matches
Disallow: /login
Disallow: /register
Disallow: /results
Disallow: /compare

Sitemap: ${SITE_URL}/sitemap.xml
`);

  console.log(`prerender: ${breeds.length} breed pages, ${COLLECTIONS.length + 1} topic pages, sitemap with ${paths.length} URLs (${SITE_URL})`);
};

main().catch((err) => {
  console.error('prerender failed:', err);
  process.exitCode = 1;
});
