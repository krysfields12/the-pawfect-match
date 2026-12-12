import { Link, Navigate, useParams } from 'react-router-dom';
import { usePageMeta } from '../lib/usePageMeta';
import { breedPath } from '../../shared/slug.js';
import { useBreeds } from '../lib/useBreeds';
import { breedDescription, fitNotes, scoreBreed, TRAIT_LABELS } from '../lib/matching';
import { useMyAnswers } from '../lib/myAnswers';
import { topicsByBreed } from '../lib/topics';
import { useMemo } from 'react';
import { MAX_COMPARE, toggleCompare, useCompare } from '../lib/compare';
import DogTag from '../components/DogTag';
import BreedPhoto from '../components/BreedPhoto';
import TraitMeter from '../components/TraitMeter';
import AdoptionFinder from '../components/AdoptionFinder';
import InsuranceTip from '../components/InsuranceTip';
import { contactHref } from '../../shared/contact.js';

const Fact = ({ label, value, suffix = '' }) =>
  value ? (
    <div className="fact">
      <dt>{label}</dt>
      <dd>{value}{suffix}</dd>
    </div>
  ) : null;

export default function BreedProfile() {
  const { id } = useParams();
  const { breeds, loading, error } = useBreeds();
  const breed = breeds.find((b) => b.slug === id) || breeds.find((b) => String(b.id) === id);
  usePageMeta({
    title: breed ? `${breed.name}: personality, care and fit` : undefined,
    description: breed ? breedDescription(breed) : undefined,
  });
  const answers = useMyAnswers();
  const compareIds = useCompare();
  const topicsMap = useMemo(() => (breeds.length ? topicsByBreed(breeds) : new Map()), [breeds]);

  if (loading) return <p className="loading">Loading breed…</p>;
  if (error) return <div className="page"><p className="form-error">Couldn't load this breed. Check that the server is running, then refresh.</p></div>;
  if (!breed) {
    return (
      <div className="page page-narrow">
        <div className="empty-state">
          <h2>We couldn't find that breed</h2>
          <p className="muted">It may have been removed or renamed.</p>
          <Link to="/breeds" className="btn btn-primary">Browse all breeds</Link>
        </div>
      </div>
    );
  }

  // Old /breeds/123 links move to the readable /breeds/beagle address.
  if (breed.slug && id !== breed.slug) return <Navigate to={breedPath(breed)} replace />;

  const { good, caution } = fitNotes(breed);
  const match = answers ? scoreBreed(breed, answers) : null;
  const comparing = compareIds.includes(String(breed.id));
  const compareFull = !comparing && compareIds.length >= MAX_COMPARE;
  const temperament = breed.temperament ? breed.temperament.split(',').map((t) => t.trim()) : [];

  return (
    <div className="page profile">
      <Link to="/breeds" className="back-link">Back to all breeds</Link>

      <div className="profile-top">
        <BreedPhoto breed={breed} className="profile-photo" eager />
        <div className="kennel profile-card">
          <h1>{breed.name}</h1>
          {breed.bred_for && <p className="profile-bred">Originally bred for {breed.bred_for.toLowerCase()}.</p>}
          {breed.common === false && (
            <p className="rare-note small">
              A rare breed. It can be hard to find in the US, so expect waitlists or importing.
            </p>
          )}
          {temperament.length > 0 && (
            <ul className="tags" aria-label="Temperament">
              {temperament.map((t) => <li key={t}>{t}</li>)}
            </ul>
          )}
          <dl className="facts">
            <Fact label="Size" value={breed.size} />
            <Fact label="Group" value={breed.breed_group} />
            <Fact label="Weight" value={breed.weight} suffix=" kg" />
            <Fact label="Height" value={breed.height} suffix=" cm" />
            <Fact label="Life span" value={breed.life_span} />
            <Fact label="Origin" value={breed.origin} />
          </dl>
          <button
            type="button"
            className={`compare-toggle profile-compare${comparing ? ' on' : ''}`}
            aria-pressed={comparing}
            disabled={compareFull}
            onClick={() => toggleCompare(breed.id)}
          >
            {comparing ? 'Added to compare' : compareFull ? `Compare is full (${MAX_COMPARE} breeds)` : 'Add to compare'}
          </button>
        </div>
      </div>

      {match ? (
        <section className="your-match" aria-labelledby="your-match-title">
          <DogTag score={match.score} />
          <div>
            <h2 id="your-match-title" className="h3">How a {breed.name} fits your home</h2>
            {match.reasons.length > 0 && (
              <ul className="check-list">{match.reasons.map((r) => <li key={r}>{r}</li>)}</ul>
            )}
            {match.concerns.length > 0 && (
              <ul className="caution-list">{match.concerns.map((c) => <li key={c}>{c}</li>)}</ul>
            )}
            <p className="small muted your-match-note">
              Based on your latest quiz answers. <Link to="/quiz">Retake the quiz</Link>
            </p>
          </div>
        </section>
      ) : (
        <p className="your-match-prompt">
          <Link to="/quiz">Take the 2-minute quiz</Link> to see how well a {breed.name} matches your home.
        </p>
      )}

      <div className="profile-grid">
        <section aria-labelledby="traits-title">
          <h2 id="traits-title" className="h3">Personality and care</h2>
          <div className="meters">
            {Object.keys(TRAIT_LABELS).map((key) => (
              <TraitMeter key={key} trait={key} value={breed[key]} />
            ))}
          </div>
          {breed.traits_source === 'estimated' && (
            <p className="small muted note">
              These ratings are estimated from the breed's temperament, so treat them as a rough guide.
            </p>
          )}
        </section>

        <section aria-labelledby="fit-title">
          <h2 id="fit-title" className="h3">Is a {breed.name} right for you?</h2>
          {good.length > 0 && (
            <>
              <h3 className="h4">A good fit if</h3>
              <ul className="check-list">{good.map((g) => <li key={g}>{g}</li>)}</ul>
            </>
          )}
          {caution.length > 0 && (
            <>
              <h3 className="h4 spaced">Think twice if</h3>
              <ul className="caution-list">{caution.map((c) => <li key={c}>{c}</li>)}</ul>
            </>
          )}
        </section>
      </div>

      {(topicsMap.get(String(breed.id)) || []).length > 0 && (
        <section className="related-topics" aria-labelledby="featured-title">
          <h2 id="featured-title" className="h3">The {breed.name} makes these lists</h2>
          <ul className="topic-links">
            {topicsMap.get(String(breed.id)).map((c) => (
              <li key={c.slug}><Link to={`/best-dogs/${c.slug}`}>{c.title}</Link></li>
            ))}
          </ul>
        </section>
      )}

      <AdoptionFinder breedName={breed.name} />
      <InsuranceTip breed={breed} placement="profile" />

      <p className="small muted report-mistake">
        Spot a mistake about the {breed.name}?{' '}
        <a href={contactHref(`Correction: ${breed.name}`)}>Let us know</a>
      </p>
    </div>
  );
}
