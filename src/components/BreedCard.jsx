import { Link } from 'react-router-dom';
import { breedPath } from '../../shared/slug.js';
import BreedPhoto from './BreedPhoto';
import TraitMeter from './TraitMeter';
import DogTag from './DogTag';
import { MAX_COMPARE, toggleCompare, useCompare } from '../lib/compare';

export default function BreedCard({ breed, match }) {
  const compareIds = useCompare();
  const comparing = compareIds.includes(String(breed.id));
  const full = !comparing && compareIds.length >= MAX_COMPARE;

  return (
    <article className="breed-card">
      <Link to={breedPath(breed)} className="breed-card-link">
        <div className="breed-card-media">
          <BreedPhoto breed={breed} />
          {match && (
            <div className="breed-card-score">
              <DogTag score={match.score} small />
            </div>
          )}
        </div>
        <div className="breed-card-body">
          <h3>{breed.name}</h3>
          <p className="breed-card-meta">
            {[breed.size, breed.breed_group].filter(Boolean).join(', ')}
            {breed.common === false && <span className="rare-badge">Rare</span>}
          </p>
          <div className="breed-card-traits">
            <TraitMeter trait="energy" value={breed.energy} compact />
            <TraitMeter trait="shedding" value={breed.shedding} compact />
            <TraitMeter trait="barking" value={breed.barking} compact />
          </div>
        </div>
      </Link>
      <div className="breed-card-foot">
        <button
          type="button"
          className={`compare-toggle${comparing ? ' on' : ''}`}
          aria-pressed={comparing}
          disabled={full}
          title={full ? `You can compare up to ${MAX_COMPARE} breeds` : undefined}
          onClick={() => toggleCompare(breed.id)}
        >
          {comparing ? 'Added to compare' : 'Compare'}
        </button>
      </div>
    </article>
  );
}
