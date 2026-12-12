import { climateTraits } from '../../shared/climate.js';
import { Link } from 'react-router-dom';
import { track } from '../lib/analytics';

const LINK = import.meta.env.VITE_INSURANCE_URL;
// Partner's name, e.g. "Lemonade". Without it the button stays generic.
const NAME = import.meta.env.VITE_INSURANCE_NAME;

const riskNote = (breed) => {
  if (!breed) return 'Vet bills for an accident or illness can run into the thousands.';
  if (climateTraits(breed.name).flatFaced)
    return `Flat-faced breeds like the ${breed.name} are prone to breathing problems, which can be expensive to treat.`;
  if (breed.size === 'Large' || breed.size === 'Giant')
    return `Big dogs like the ${breed.name} are more prone to joint problems, and their care costs more.`;
  return `Even healthy breeds like the ${breed.name} have accidents. Vet bills can run into the thousands.`;
};

// Shown only when a referral link is configured (VITE_INSURANCE_URL).
export default function InsuranceTip({ breed, placement }) {
  if (!LINK) return null;
  return (
    <aside className="insurance-tip" aria-label="Pet insurance">
      <h3 className="h4">Plan for vet bills before you bring a dog home</h3>
      <p>{riskNote(breed)} Pet insurance is cheapest when your dog is young and has no pre-existing conditions.</p>
      <a
        href={LINK}
        target="_blank"
        rel="noreferrer sponsored"
        className="btn btn-secondary btn-sm"
        onClick={() => track('insurance_clicked', { placement, breed: breed?.name })}
      >
        {NAME ? `Get a ${NAME} quote` : 'Compare pet insurance quotes'}
      </a>
      <p className="small muted insurance-disclosure">
        Partner link: we may earn a commission at no cost to you. <Link to="/about#partners">How we're paid</Link>
      </p>
    </aside>
  );
}
