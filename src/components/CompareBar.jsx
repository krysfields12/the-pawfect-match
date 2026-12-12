import { Link, useLocation } from 'react-router-dom';
import { MAX_COMPARE, clearCompare, toggleCompare, useCompare } from '../lib/compare';
import { useBreeds } from '../lib/useBreeds';

// Sticky bar that appears once a breed is picked for comparison.
export default function CompareBar() {
  const ids = useCompare();
  const { breeds } = useBreeds();
  const { pathname } = useLocation();

  if (ids.length === 0 || pathname === '/compare') return null;
  const picked = ids.map((id) => breeds.find((b) => String(b.id) === id)).filter(Boolean);

  return (
    <aside className="compare-bar" aria-label="Breeds to compare">
      <div className="compare-bar-inner">
        <p className="compare-bar-count">{picked.length} of {MAX_COMPARE} breeds picked</p>
        <ul className="compare-bar-list">
          {picked.map((b) => (
            <li key={b.id}>
              {b.name}
              <button type="button" aria-label={`Remove ${b.name}`} onClick={() => toggleCompare(b.id)}>×</button>
            </li>
          ))}
          {picked.length < MAX_COMPARE && (
            <li className="compare-bar-hint">Pick {picked.length === 0 ? 'breeds' : 'another breed'} to compare</li>
          )}
        </ul>
        <div className="row-actions">
          <button type="button" className="btn btn-quiet btn-sm compare-bar-clear" onClick={clearCompare}>Clear</button>
          {picked.length >= 2 ? (
            <Link to={`/compare?ids=${ids.join(',')}`} className="btn btn-primary btn-sm">Compare {picked.length} breeds</Link>
          ) : (
            <span className="btn btn-primary btn-sm" aria-disabled="true" style={{ opacity: 0.45 }}>Compare</span>
          )}
        </div>
      </div>
    </aside>
  );
}
