import { useEffect, useMemo, useState } from 'react';
import { usePageMeta } from '../lib/usePageMeta';
import { breedPath } from '../../shared/slug.js';
import { Link, Navigate, useLocation, useSearchParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { commonOnly, useBreeds } from '../lib/useBreeds';
import { useAuth } from '../lib/AuthContext';
import { rankBreeds, nextSteps } from '../lib/matching';
import { QUESTIONS, answersFromParams, answersToQuery, isComplete } from '../lib/quiz';
import { rememberAnswers, useMyAnswers } from '../lib/myAnswers';
import { topicsForAnswers } from '../lib/topics';
import BreedPhoto from '../components/BreedPhoto';
import DogTag from '../components/DogTag';
import AdoptionFinder from '../components/AdoptionFinder';
import InsuranceTip from '../components/InsuranceTip';
import { track } from '../lib/analytics';

const mustLabel = (id, answers) => {
  const q = QUESTIONS.find((x) => x.id === id);
  const o = q?.options.find((x) => x.value === answers[id]);
  return o?.summary || o?.label || id;
};

const answerSummary = (answers) =>
  QUESTIONS.map((q) => q.options.find((o) => o.value === answers[q.id]))
    .filter((o) => o?.summary)
    .map((o) => o.summary);

export default function Results() {
  usePageMeta({ title: 'Your dog breed matches' });
  const [params] = useSearchParams();
  const location = useLocation();
  const { breeds, loading, error } = useBreeds();
  const { user } = useAuth();
  const [saveState, setSaveState] = useState('idle');
  const myAnswers = useMyAnswers();

  const answers = useMemo(() => answersFromParams(params), [params]);
  const includeRare = params.get('rare') === '1';
  const matches = useMemo(
    () => (breeds.length ? rankBreeds(includeRare ? breeds : commonOnly(breeds), answers, 5) : []),
    [breeds, answers, includeRare]
  );
  const rareQuery = new URLSearchParams(params);
  if (includeRare) rareQuery.delete('rare');
  else rareQuery.set('rare', '1');

  // If this browser has no saved answers yet (e.g. a bookmarked link), adopt these.
  useEffect(() => {
    if (!myAnswers) rememberAnswers(answers);
  }, [answers, myAnswers]);

  if (!isComplete(answers)) return <Navigate to="/quiz" replace />;
  if (loading) return <p className="loading">Finding your matches…</p>;
  if (error) return <div className="page"><p className="form-error">Couldn't load breeds. Check that the server is running, then refresh.</p></div>;

  const [top, ...rest] = matches;
  const here = `${location.pathname}${location.search}`;
  // Shared links point at /match/<breed> so link previews show the top breed.
  const shareUrl = top ? `${window.location.origin}/match/${top.slug}?${answersToQuery(answers)}` : window.location.href;

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      track('results_link_copied');
      toast.success('Link copied');
    } catch {
      toast.error("Couldn't copy. Copy the address from your browser bar instead.");
    }
  };

  const save = async () => {
    setSaveState('saving');
    try {
      const { saveMatches } = await import('../lib/savedMatches');
      await saveMatches(user.uid, matches, answers);
      track('results_saved');
      setSaveState('saved');
      toast.success('Saved to My matches');
    } catch (err) {
      console.error(err);
      setSaveState('idle');
      toast.error("Couldn't save your matches. Try again.");
    }
  };

  return (
    <div className="page results">
      <header className="page-head results-head">
        <div>
          <h1>Your best matches</h1>
          <p>For {answerSummary(answers).join(', ')}.</p>
          {answers.must?.length > 0 && (
            <p className="small must-line">
              Must-haves: {answers.must.map((id) => mustLabel(id, answers)).join(', ')}
            </p>
          )}
        </div>
        <div className="results-actions">
          {user ? (
            <button className="btn btn-primary" onClick={save} disabled={saveState !== 'idle'}>
              {saveState === 'saved' ? 'Saved' : saveState === 'saving' ? 'Saving…' : 'Save matches'}
            </button>
          ) : (
            <Link className="btn btn-primary" to={`/login?next=${encodeURIComponent(here)}`}>Sign in to save</Link>
          )}
          <button className="btn btn-secondary" onClick={copyLink}>Copy link</button>
          <Link className="btn btn-quiet" to={`/quiz?${answersToQuery(answers)}`}>Change answers</Link>
        </div>
      </header>

      {top && top.mustMissed?.length > 0 && (
        <p className="no-perfect-match">
          No breed meets every must-have, so these come closest. Try unmarking one in{' '}
          <Link to={`/quiz?${answersToQuery(answers)}`}>your answers</Link> for more options.
        </p>
      )}

      {top && (
        <article className="kennel top-match">
          <BreedPhoto breed={top} className="top-match-photo" eager />
          <div className="top-match-body">
            <div className="top-match-title">
              <div>
                <p className="top-match-rank">Your top match</p>
                <h2>{top.name}</h2>
                <p className="muted">{[top.size, top.breed_group].filter(Boolean).join(', ')}</p>
              </div>
              <DogTag score={top.score} />
            </div>
            {top.reasons.length > 0 && (
              <>
                <h3 className="h4">Why it fits</h3>
                <ul className="check-list">{top.reasons.map((r) => <li key={r}>{r}</li>)}</ul>
              </>
            )}
            {top.concerns.length > 0 && (
              <>
                <h3 className="h4 spaced">Keep in mind</h3>
                <ul className="caution-list">{top.concerns.map((c) => <li key={c}>{c}</li>)}</ul>
              </>
            )}
            <Link to={breedPath(top)} className="btn btn-secondary spaced">Read the full {top.name} profile</Link>
          </div>
        </article>
      )}

      {rest.length > 0 && (
        <section aria-labelledby="more-title" className="more-matches">
          <h2 id="more-title" className="h3">Also a strong fit</h2>
          <ol className="match-list">
            {rest.map((m) => (
              <li key={m.id} className="match-row">
                <BreedPhoto breed={m} className="match-row-photo" />
                <div className="match-row-body">
                  <h3 className="h4"><Link to={breedPath(m)}>{m.name}</Link></h3>
                  {m.reasons[0] && <p className="small"><span className="fit-good">Fits:</span> {m.reasons.slice(0, 2).join('. ')}.</p>}
                  {m.concerns[0] && <p className="small"><span className="fit-warn">Watch for:</span> {m.concerns[0]}.</p>}
                </div>
                <DogTag score={m.score} small />
              </li>
            ))}
          </ol>
        </section>
      )}

      {top && (
        <div className="results-bottom">
          <section className="next-steps" aria-labelledby="steps-title">
            <h2 id="steps-title" className="h3">If you bring home a {top.name}</h2>
            <ol>
              {nextSteps(top).map((s) => <li key={s}>{s}</li>)}
            </ol>
          </section>
          <AdoptionFinder breedName={top.name} />
        </div>
      )}

      {top && <InsuranceTip breed={top} placement="results" />}

      {topicsForAnswers(answers).length > 0 && (
        <section className="related-topics" aria-labelledby="related-title">
          <h2 id="related-title" className="h3">Keep exploring</h2>
          <p className="muted">More breeds that suit a home like yours:</p>
          <ul className="topic-links">
            {topicsForAnswers(answers).map((c) => (
              <li key={c.slug}><Link to={`/best-dogs/${c.slug}`}>{c.title}</Link></li>
            ))}
          </ul>
        </section>
      )}

      <p className="small muted rare-toggle">
        {includeRare
          ? 'Including rare breeds that can be hard to find in the US. '
          : 'Showing breeds you can realistically find in the US. '}
        <Link to={`/results?${rareQuery.toString()}`} replace>
          {includeRare ? 'Show common breeds only' : 'Include rare breeds'}
        </Link>
      </p>

      <p className="small muted disclaimer">
        Breed ratings describe what's typical. Every dog is an individual, so meet a dog and ask the shelter or
        breeder about its personality before you decide.
      </p>
    </div>
  );
}
