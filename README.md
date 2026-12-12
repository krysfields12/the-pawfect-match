# Breed & Me

Breed & Me ([breedandme.com](https://breedandme.com)) helps people find a dog breed that fits their life. Visitors answer 10 questions about their home, schedule, family and tolerance for shedding and barking. The app scores every breed against those answers and explains each match: what fits, what to think twice about, and how to find that breed at shelters and rescues nearby.

## Features

- **Lifestyle quiz** with 10 one-at-a-time questions. Results live in the URL, so they can be shared or bookmarked.
- **Explainable matching.** Each breed has 1–5 ratings for energy, shedding, grooming, barking, trainability, kids, other dogs, strangers and protectiveness. Every rule in `src/lib/matching.js` adds to a score and produces a plain-language reason or concern.
- **Breed directory** with search, size, group and life span filters, plus quick filters for low shedding, quiet, and great with kids.
- **Breed profiles** with trait meters, "A good fit if / Think twice if" lists, and links to shelters and rescues by ZIP code.
- **Accounts** (Firebase Auth, email or Google) to save matches.
- **Admin tools** to add, edit and delete breeds, and to manage users and admin roles.

## Tech stack

- **Frontend:** React 19, React Router, Vite, plain CSS (design tokens in `src/styles/global.css`)
- **Backend:** Node.js, Express 5
- **Database:** PostgreSQL (breeds), Firestore (saved matches, profile photos, admin roles)
- **Auth:** Firebase Auth; the API verifies Firebase ID tokens
- **Data:** [The Dog API](https://thedogapi.com) for breeds and photos, [API Ninjas](https://api-ninjas.com/api/dogs) for trait ratings
- **Hosting:** Vercel (frontend), Render (API and database)

## Project structure

```
server/            Express API
  index.js         Routes and auth middleware
  db/index.js      Postgres connection
  db/seed.js       Loads breeds and trait ratings
shared/            Code used by both server and client (trait estimates, size buckets)
src/
  pages/           One file per route
  components/      Navbar, BreedCard, DogTag, TraitMeter, AdoptionFinder…
  lib/             API client, auth context, quiz questions, matching engine
  styles/          global.css (design system) and pages.css
```

## Setup

### 1. Install

```bash
git clone https://github.com/krysfields12/the-pawfect-match.git
cd the-pawfect-match
npm install
```

### 2. Environment variables

Create a `.env` file in the project root:

```
# Postgres
PGHOST=
PGPORT=5432
PGUSER=
PGPASSWORD=
PGDATABASE=

# Firebase Admin service account JSON, base64-encoded
FIREBASE_SERVICE_ACCOUNT_BASE64=

# Breed data (seed script only)
DOG_API_KEY=
NINJAS_API_KEY=

# Frontend: where the API runs
VITE_API_BASE=http://localhost:8080

# Optional: comma-separated list of origins allowed to call the API
CORS_ORIGINS=

# Optional: PostHog analytics (off unless set)
VITE_POSTHOG_KEY=
VITE_POSTHOG_HOST=https://us.i.posthog.com

# Optional: pet insurance referral link (the insurance block is hidden unless set)
VITE_INSURANCE_URL=
# Optional: the partner's name, e.g. Lemonade (button reads "Get a Lemonade quote")
VITE_INSURANCE_NAME=

# Optional: your public URL, for canonical links and the sitemap
SITE_URL=
```

Analytics events: `quiz_started`, `quiz_answered`, `quiz_completed`, `results_saved`, `results_link_copied`, `compare_viewed`, `adoption_link_clicked`, `insurance_clicked`, plus page views.

`.env` is in `.gitignore`. Never commit keys.

### 3. Seed the database

```bash
npm run seed
```

This adds the trait columns if they're missing, deletes every row in `dog_breeds`, and reloads all breeds. Breeds API Ninjas doesn't recognize get ratings estimated from their temperament; those profiles show a note.

### 4. Breed data file

`npm run seed` also writes `public/data/breeds.json`, the breed list the site loads instantly (and the source for the search-engine pages below). After editing breeds in the database, refresh it with:

```bash
npm run export-breeds
```

Commit `public/data/breeds.json` and push.

### 5. Run

```bash
npm start      # API on http://localhost:8080
npm run dev    # app on http://localhost:5173
```

## Search engine pages

`npm run build` runs `vite build`, then `scripts/prerender.js`, which writes a real HTML page for every breed (`/breeds/beagle`), every topic list (`/best-dogs/apartments`), the home page, `sitemap.xml` and `robots.txt`. Search engines and link previews read those pages without running JavaScript; the React app takes over when it loads. Topic lists are defined in `shared/collections.js` and ranked by the same matching engine as the quiz.

`SITE_URL` in Vercel is set to `https://breedandme.com`, so canonical links and the sitemap use the custom domain. The old `the-pawfect-match.vercel.app` address redirects there (see `vercel.json`).

## Deployment

- **Render (API):** set the Postgres, Firebase and `CORS_ORIGINS` variables. `CORS_ORIGINS` should be your Vercel URL.
- **Vercel (frontend):** set `VITE_API_BASE` to your Render URL.
- **Firestore rules:** copy `firestore.rules` into the Firebase console (Firestore → Rules). Users can only read and write their own `users/{uid}` profile and matches; only the server touches `roles`. Profile photos are stored in Firestore as small JPEGs, so Cloud Storage (which needs the paid Blaze plan) isn't used.

## Admin access

The first admin has to be set by hand: in the Firestore console, create a document at `roles/{your uid}` with `role: "admin"`. After that, admins can promote other users from the Admin page.
