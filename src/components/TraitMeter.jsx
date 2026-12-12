import { TRAIT_LABELS } from '../lib/matching';

const describe = (key, value) => {
  const t = TRAIT_LABELS[key];
  if (value <= 2) return t.low;
  if (value >= 4) return t.high;
  return 'Moderate';
};

export default function TraitMeter({ trait, value, compact = false }) {
  if (!value) return null;
  const { label } = TRAIT_LABELS[trait];
  return (
    <div className={`meter${compact ? ' meter-compact' : ''}`}>
      <span className="meter-name">{label}</span>
      <span className="meter-dots" role="img" aria-label={`${label}: ${value} out of 5, ${describe(trait, value)}`}>
        {[1, 2, 3, 4, 5].map((n) => (
          <span key={n} className={`meter-dot${n <= value ? ' on' : ''}`} />
        ))}
      </span>
      <span className="meter-word" aria-hidden="true">{describe(trait, value)}</span>
    </div>
  );
}
