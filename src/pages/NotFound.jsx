import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="page page-narrow">
      <div className="empty-state">
        <h1 className="h2">This page wandered off</h1>
        <p className="muted">The link may be old, or the address may have a typo.</p>
        <Link to="/" className="btn btn-primary">Go to the home page</Link>
      </div>
    </div>
  );
}
