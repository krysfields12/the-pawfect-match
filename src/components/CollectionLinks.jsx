import { Link } from 'react-router-dom';
import { COLLECTIONS } from '../../shared/collections.js';

export default function CollectionLinks({ exclude }) {
  return (
    <ul className="topic-links">
      {COLLECTIONS.filter((c) => c.slug !== exclude).map((c) => (
        <li key={c.slug}><Link to={`/best-dogs/${c.slug}`}>{c.short}</Link></li>
      ))}
    </ul>
  );
}
