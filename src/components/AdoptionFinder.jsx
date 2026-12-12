import { useState } from 'react';
import { track } from '../lib/analytics';

const ZIP_KEY = 'pawfect-zip';

const readZip = () => {
  try {
    return localStorage.getItem(ZIP_KEY) || '';
  } catch {
    return '';
  }
};

// Links out to shelters and breed rescues near a ZIP code.
export default function AdoptionFinder({ breedName }) {
  const [zip, setZip] = useState(readZip);
  const valid = /^\d{5}$/.test(zip);

  const update = (value) => {
    const clean = value.replace(/\D/g, '').slice(0, 5);
    setZip(clean);
    try {
      localStorage.setItem(ZIP_KEY, clean);
    } catch {
      /* storage unavailable */
    }
  };

  const search = (query) => `https://www.google.com/search?q=${encodeURIComponent(query)}`;
  const maps = (query) => `https://www.google.com/maps/search/${encodeURIComponent(query)}`;

  return (
    <section className="adopt" aria-labelledby="adopt-title">
      <h3 id="adopt-title">Find {breedName ? `a ${breedName}` : 'a dog'} near you</h3>
      <p className="muted small">
        Many purebred and mixed dogs are waiting in shelters and breed rescues. Start there.
      </p>
      <div className="field adopt-zip">
        <label htmlFor="adopt-zip">ZIP code</label>
        <input
          id="adopt-zip"
          type="text"
          inputMode="numeric"
          autoComplete="postal-code"
          placeholder="21201"
          value={zip}
          onChange={(e) => update(e.target.value)}
        />
      </div>
      {valid ? (
        <ul className="adopt-links">
          <li><a href={maps(`animal shelters near ${zip}`)} target="_blank" rel="noreferrer" onClick={() => track('adoption_link_clicked', { breed: breedName })}>Animal shelters near {zip}</a></li>
          {breedName && (
            <li><a href={search(`${breedName} rescue near ${zip}`)} target="_blank" rel="noreferrer" onClick={() => track('adoption_link_clicked', { breed: breedName })}>{breedName} rescues near {zip}</a></li>
          )}
          {breedName && (
            <li><a href={search(`${breedName} for adoption near ${zip}`)} target="_blank" rel="noreferrer" onClick={() => track('adoption_link_clicked', { breed: breedName })}>{breedName} dogs up for adoption</a></li>
          )}
        </ul>
      ) : (
        <p className="small muted">Enter a 5-digit ZIP code to see links.</p>
      )}
    </section>
  );
}
