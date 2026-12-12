import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../lib/AuthContext';
import { loadMatches } from '../lib/savedMatches';
import { answersToQuery } from '../lib/quiz';
import BreedPhoto from '../components/BreedPhoto';
import DogTag from '../components/DogTag';

export default function MyMatches() {
  const { user, ready } = useAuth();
  const [state, setState] = useState({ matches: [], loading: true, error: false });

  useEffect(() => {
    if (!user) return;
    loadMatches(user.uid)
      .then((matches) => setState({ matches, loading: false, error: false }))
      .catch((err) => {
        console.error(err);
        setState({ matches: [], loading: false, error: true });
      });
  }, [user]);

  if (ready && !user) return <Navigate to="/login?next=/matches" replace />;
  if (!ready || state.loading) return <p className="loading">Loading your matches…</p>;

  const { matches, error } = state;
  const answers = matches.find((m) => m.answers)?.answers;
  const savedAt = matches[0]?.savedAt ? new Date(matches[0].savedAt).toLocaleDateString() : null;

  return (
    <div className="page page-narrow">
      <header className="page-head">
        <h1>My matches</h1>
        {savedAt && <p>Saved on {savedAt}.</p>}
      </header>

      {error && <p className="form-error">Couldn't load your saved matches. Refresh to try again.</p>}

      {!error && matches.length === 0 && (
        <div className="empty-state">
          <h2 className="h3">No saved matches yet</h2>
          <p className="muted">Take the quiz, then choose Save matches to keep your results here.</p>
          <Link to="/quiz" className="btn btn-primary">Take the quiz</Link>
        </div>
      )}

      {matches.length > 0 && (
        <>
          <ol className="match-list">
            {matches.map((m) => (
              <li key={m.docId} className="match-row">
                <BreedPhoto breed={m} className="match-row-photo" />
                <div className="match-row-body">
                  <h2 className="h4">
                    {m.breedId ? <Link to={`/breeds/${m.breedId}`}>{m.name}</Link> : m.name}
                  </h2>
                  {m.reasons?.[0] && <p className="small"><span className="fit-good">Fits:</span> {m.reasons.slice(0, 2).join('. ')}.</p>}
                  {m.concerns?.[0] && <p className="small"><span className="fit-warn">Watch for:</span> {m.concerns[0]}.</p>}
                </div>
                {typeof m.score === 'number' && <DogTag score={m.score} small />}
              </li>
            ))}
          </ol>
          <div className="row-actions">
            {answers && <Link to={`/results?${answersToQuery(answers)}`} className="btn btn-secondary">See full results</Link>}
            <Link to="/quiz" className="btn btn-quiet">Retake the quiz</Link>
          </div>
        </>
      )}
    </div>
  );
}
