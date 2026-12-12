import { Link } from 'react-router-dom';
import { usePageMeta } from '../lib/usePageMeta';
import { COLLECTIONS } from '../../shared/collections.js';

export default function CollectionIndex() {
  usePageMeta({ title: 'Best dog breeds for every kind of home', description: 'Lists of the best dog breeds for apartments, allergies, first-time owners, families, quiet homes, active owners and more.' });
  return (
    <div className="page page-narrow">
      <header className="page-head">
        <h1>Best dog breeds for every kind of home</h1>
        <p>Start with the list closest to your situation, or take the quiz for a list made for you.</p>
      </header>
      <ul className="collection-index">
        {COLLECTIONS.map((c) => (
          <li key={c.slug}>
            <Link to={`/best-dogs/${c.slug}`} className="h4">{c.title}</Link>
            <p className="small muted">{c.intro}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
