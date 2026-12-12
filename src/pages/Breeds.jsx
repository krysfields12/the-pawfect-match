import { useMemo, useState } from 'react';
import { usePageMeta } from '../lib/usePageMeta';
import { Link, useSearchParams } from 'react-router-dom';
import { commonOnly, useBreeds } from '../lib/useBreeds';
import { useMatchScores } from '../lib/useMatchScores';
import BreedCard from '../components/BreedCard';
import CollectionLinks from '../components/CollectionLinks';
import { familiarityBonus } from '../../shared/familiar.js';

const PER_PAGE = 12;

const lifeSpanBucket = (lifeSpan) => {
  const n = parseInt(lifeSpan, 10);
  if (isNaN(n)) return null;
  if (n < 10) return 'short';
  if (n <= 12) return 'medium';
  return 'long';
};

export default function Breeds() {
  usePageMeta({ title: 'Dog breeds', description: 'Browse dog breeds by size, group and life span, with 1–5 ratings for energy, shedding, barking and more.' });
  const { breeds, loading, error } = useBreeds();
  const { answers, scores } = useMatchScores(breeds);
  const [params, setParams] = useSearchParams();
  const [visible, setVisible] = useState(PER_PAGE);

  const q = params.get('q') || '';
  const size = params.get('size') || '';
  const group = params.get('group') || '';
  const life = params.get('life') || '';
  const lowShed = params.get('lowshed') === '1';
  const quiet = params.get('quiet') === '1';
  const kids = params.get('kids') === '1';
  const rare = params.get('rare') === '1';
  const sort = answers ? params.get('sort') || 'match' : 'name';

  const setFilter = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
    setVisible(PER_PAGE);
  };

  const groups = useMemo(() => [...new Set(breeds.map((b) => b.breed_group).filter(Boolean))].sort(), [breeds]);

  const rareCount = breeds.length - commonOnly(breeds).length;
  const filtered = (rare ? breeds : commonOnly(breeds)).filter((b) => {
    if (q && !`${b.name} ${b.temperament || ''}`.toLowerCase().includes(q.toLowerCase())) return false;
    if (size && b.size !== size) return false;
    if (group && b.breed_group !== group) return false;
    if (life && lifeSpanBucket(b.life_span) !== life) return false;
    if (lowShed && b.shedding > 2) return false;
    if (quiet && b.barking > 2) return false;
    if (kids && b.good_with_children < 4) return false;
    return true;
  });

  if (sort === 'match') {
    const key = (x) => scores.get(String(x.id)).score + familiarityBonus(x.name);
    filtered.sort((a, b) => key(b) - key(a) || a.name.localeCompare(b.name));
  }

  const hasFilters = q || size || group || life || lowShed || quiet || kids || rare;

  return (
    <div className="page">
      <header className="page-head">
        <h1>Dog breeds</h1>
        <p>Search by name or personality, or narrow the list to what matters for your home.</p>
      </header>

      <nav className="breeds-topics" aria-label="Breed lists">
        <span className="small muted">Popular lists:</span>
        <CollectionLinks />
      </nav>

      <div className="filters" role="search">
        <div className="field filters-search">
          <label htmlFor="breed-search">Search</label>
          <input
            id="breed-search"
            type="search"
            placeholder="Try “retriever” or “calm”"
            value={q}
            onChange={(e) => setFilter('q', e.target.value)}
          />
        </div>
        <div className="field">
          <label htmlFor="f-size">Size</label>
          <select id="f-size" value={size} onChange={(e) => setFilter('size', e.target.value)}>
            <option value="">Any size</option>
            <option>Small</option>
            <option>Medium</option>
            <option>Large</option>
            <option>Giant</option>
          </select>
        </div>
        <div className="field">
          <label htmlFor="f-group">Breed group</label>
          <select id="f-group" value={group} onChange={(e) => setFilter('group', e.target.value)}>
            <option value="">Any group</option>
            {groups.map((g) => <option key={g}>{g}</option>)}
          </select>
        </div>
        <div className="field">
          <label htmlFor="f-life">Life span</label>
          <select id="f-life" value={life} onChange={(e) => setFilter('life', e.target.value)}>
            <option value="">Any</option>
            <option value="short">Under 10 years</option>
            <option value="medium">10–12 years</option>
            <option value="long">13+ years</option>
          </select>
        </div>
        <div className="filters-toggles" role="group" aria-label="Quick filters">
          <button type="button" className={`chip${lowShed ? ' on' : ''}`} aria-pressed={lowShed} onClick={() => setFilter('lowshed', lowShed ? '' : '1')}>Low shedding</button>
          <button type="button" className={`chip${quiet ? ' on' : ''}`} aria-pressed={quiet} onClick={() => setFilter('quiet', quiet ? '' : '1')}>Quiet</button>
          <button type="button" className={`chip${kids ? ' on' : ''}`} aria-pressed={kids} onClick={() => setFilter('kids', kids ? '' : '1')}>Great with kids</button>
          {rareCount > 0 && (
            <button
              type="button"
              className={`chip${rare ? ' on' : ''}`}
              aria-pressed={rare}
              onClick={() => setFilter('rare', rare ? '' : '1')}
              title="Breeds that are hard to find in the US, mostly with estimated ratings"
            >
              Include rare breeds ({rareCount})
            </button>
          )}
          {hasFilters && (
            <button type="button" className="btn btn-quiet btn-sm" onClick={() => setParams({}, { replace: true })}>Clear all</button>
          )}
        </div>
      </div>

      {loading && <p className="loading">Loading breeds…</p>}
      {error && <p className="form-error">Couldn't load breeds. Check that the server is running, then refresh.</p>}

      {!loading && !error && (
        <>
          <div className="list-bar">
            <p className="results-count muted" aria-live="polite">
              {filtered.length} {filtered.length === 1 ? 'breed' : 'breeds'}
              {answers && sort === 'match' && ', best match for you first'}
            </p>
            {answers ? (
              <label className="sort-control">
                <span>Sort</span>
                <select value={sort} onChange={(e) => setFilter('sort', e.target.value === 'match' ? '' : e.target.value)}>
                  <option value="match">Best match for me</option>
                  <option value="name">Name, A to Z</option>
                </select>
              </label>
            ) : (
              <p className="small muted list-bar-tip"><Link to="/quiz">Take the quiz</Link> to see your match score on every breed.</p>
            )}
          </div>
          {filtered.length === 0 ? (
            <div className="empty-state">
              <h3>No breeds match all of those filters</h3>
              <p className="muted">Remove a filter or two to see more breeds.</p>
            </div>
          ) : (
            <div className="breed-grid">
              {filtered.slice(0, visible).map((b) => <BreedCard key={b.id} breed={b} match={scores.get(String(b.id))} />)}
            </div>
          )}
          {visible < filtered.length && (
            <div className="load-more">
              <button className="btn btn-secondary" onClick={() => setVisible((v) => v + PER_PAGE * 2)}>
                Show more breeds
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
