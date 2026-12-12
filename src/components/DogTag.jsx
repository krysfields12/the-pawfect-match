export default function DogTag({ score, small = false }) {
  return (
    <div className={`dog-tag${small ? ' dog-tag-sm' : ''}`} role="img" aria-label={`${score}% match`}>
      <span className="dog-tag-score">{score}%</span>
      <span className="dog-tag-label">match</span>
    </div>
  );
}
