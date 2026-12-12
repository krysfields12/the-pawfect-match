import { useEffect } from 'react';
import { usePageMeta } from '../lib/usePageMeta';
import { breedPath } from '../../shared/slug.js';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useBreeds } from '../lib/useBreeds';
import { useMatchScores } from '../lib/useMatchScores';
import { TRAIT_LABELS, fitNotes } from '../lib/matching';
import { setCompare, toggleCompare, useCompare } from '../lib/compare';
import BreedPhoto from '../components/BreedPhoto';
import DogTag from '../components/DogTag';
import TraitMeter from '../components/TraitMeter';
import { track } from '../lib/analytics';

export default function Compare() {
  usePageMeta({ title: 'Compare dog breeds' });
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const storedIds = useCompare();
  const { breeds, loading, error } = useBreeds();

  // A shared /compare?ids= link replaces whatever this browser had picked.
  const urlIds = (params.get('ids') || '').split(',').filter(Boolean);
  useEffect(() => {
    if (urlIds.length) setCompare(urlIds);
    // Only on first load of this URL
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.get('ids')]);

  const ids = urlIds.length ? urlIds : storedIds;
  const picked = ids.map((id) => breeds.find((b) => String(b.id) === String(id))).filter(Boolean);
  const { answers, scores } = useMatchScores(picked);
  useEffect(() => {
    if (picked.length >= 2) track('compare_viewed', { breeds: picked.length });
  }, [picked.length]);

  const remove = (id) => {
    toggleCompare(id);
    const rest = ids.filter((x) => String(x) !== String(id));
    navigate(rest.length ? `/compare?ids=${rest.join(',')}` : '/compare', { replace: true });
  };

  if (loading) return <p className="loading">Loading breeds…</p>;
  if (error) return <div className="page"><p className="form-error">Couldn't load breeds. Check that the server is running, then refresh.</p></div>;

  if (picked.length < 2) {
    return (
      <div className="page page-narrow">
        <div className="empty-state">
          <h1 className="h2">Compare breeds side by side</h1>
          <p className="muted">
            {picked.length === 1
              ? `You've picked ${picked[0].name}. Choose Compare on one or two more breeds.`
              : 'Choose Compare on two or three breeds to see them next to each other.'}
          </p>
          <Link to="/breeds" className="btn btn-primary">Browse breeds</Link>
        </div>
      </div>
    );
  }

  const facts = [
    ['Size', (b) => b.size],
    ['Weight', (b) => b.weight && `${b.weight} kg`],
    ['Height', (b) => b.height && `${b.height} cm`],
    ['Life span', (b) => b.life_span],
    ['Group', (b) => b.breed_group],
  ];

  return (
    <div className="page compare">
      <header className="page-head">
        <h1>Compare breeds</h1>
        <p>
          {answers
            ? 'Match scores use your latest quiz answers.'
            : <>Take the <Link to="/quiz">quiz</Link> to see how well each breed matches your home.</>}
        </p>
      </header>

      <div className="compare-scroll">
        <table className="compare-table" style={{ '--cols': picked.length }}>
          <thead>
            <tr>
              <td />
              {picked.map((b) => (
                <th key={b.id} scope="col">
                  <BreedPhoto breed={b} className="compare-photo" eager />
                  <Link to={breedPath(b)} className="compare-name">{b.name}</Link>
                  <button type="button" className="btn btn-quiet btn-sm" onClick={() => remove(b.id)}>Remove</button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {answers && (
              <tr className="compare-match">
                <th scope="row">Your match</th>
                {picked.map((b) => {
                  const m = scores.get(String(b.id));
                  return (
                    <td key={b.id}>
                      <DogTag score={m.score} small />
                      {m.reasons[0] && <p className="small"><span className="fit-good">Fits:</span> {m.reasons[0]}</p>}
                      {m.concerns[0] && <p className="small"><span className="fit-warn">Watch for:</span> {m.concerns[0]}</p>}
                    </td>
                  );
                })}
              </tr>
            )}
            {facts.map(([label, get]) => (
              <tr key={label}>
                <th scope="row">{label}</th>
                {picked.map((b) => <td key={b.id}>{get(b) || '—'}</td>)}
              </tr>
            ))}
            {Object.keys(TRAIT_LABELS).map((key) => (
              <tr key={key}>
                <th scope="row">{TRAIT_LABELS[key].label}</th>
                {picked.map((b) => (
                  <td key={b.id}><TraitMeter trait={key} value={b[key]} compact /></td>
                ))}
              </tr>
            ))}
            <tr>
              <th scope="row">Think twice if</th>
              {picked.map((b) => {
                const { caution } = fitNotes(b);
                return (
                  <td key={b.id} className="small">
                    {caution.length ? caution.slice(0, 3).map((c) => <p key={c}>{c}</p>) : <p className="muted">Nothing major</p>}
                  </td>
                );
              })}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
