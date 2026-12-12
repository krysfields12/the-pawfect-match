import { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { commonOnly, useBreeds } from '../lib/useBreeds';
import { rankBreeds } from '../lib/matching';
import { usePageMeta } from '../lib/usePageMeta';
import { COLLECTION_SIZE, collectionAnswers, findCollection } from '../../shared/collections.js';
import { breedPath } from '../../shared/slug.js';
import BreedPhoto from '../components/BreedPhoto';
import NotFound from './NotFound';
import CollectionLinks from '../components/CollectionLinks';

export default function Collection() {
  const { topic } = useParams();
  const collection = findCollection(topic);
  const { breeds, loading, error } = useBreeds();
  const ranked = useMemo(
    () => (collection && breeds.length ? rankBreeds(commonOnly(breeds), collectionAnswers(collection), COLLECTION_SIZE) : []),
    [breeds, collection]
  );
  usePageMeta({ title: collection?.title, description: collection?.intro });

  if (!collection) return <NotFound />;

  return (
    <div className="page collection">
      <header className="page-head">
        <h1>{collection.title}</h1>
        <p>{collection.intro}</p>
        <p className="small muted">
          Ranked by The Pawfect Match from each breed's ratings for energy, shedding, barking, trainability and more.{' '}
          <Link to="/quiz">Take the quiz</Link> for a list based on your own home.
        </p>
      </header>

      {loading && <p className="loading">Loading breeds…</p>}
      {error && <p className="form-error">Couldn't load breeds. Refresh to try again.</p>}

      <ol className="match-list collection-list">
        {ranked.map((b, i) => (
          <li key={b.id} className="match-row">
            <BreedPhoto breed={b} className="match-row-photo" />
            <div className="match-row-body">
              <h2 className="h4"><span className="collection-rank">{i + 1}.</span> <Link to={breedPath(b)}>{b.name}</Link></h2>
              <p className="small muted">{[b.size, b.breed_group].filter(Boolean).join(', ')}</p>
              {b.reasons.length > 0 && <p className="small"><span className="fit-good">Why:</span> {b.reasons.join('. ')}.</p>}
              {b.concerns[0] && <p className="small"><span className="fit-warn">Keep in mind:</span> {b.concerns[0]}.</p>}
            </div>
          </li>
        ))}
      </ol>

      <section className="collection-more" aria-labelledby="more-lists">
        <h2 id="more-lists" className="h3">More breed lists</h2>
        <CollectionLinks exclude={collection.slug} />
      </section>
    </div>
  );
}
