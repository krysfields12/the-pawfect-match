import { useState } from 'react';

// Breed photo with a plain fallback when the image is missing or fails to load.
export default function BreedPhoto({ breed, className = '', eager = false }) {
  const [failed, setFailed] = useState(false);
  if (!breed.image_url || failed) {
    return (
      <div className={`breed-photo breed-photo-empty ${className}`} aria-hidden="true">
        <span>{breed.name.charAt(0)}</span>
      </div>
    );
  }
  return (
    <img
      className={`breed-photo ${className}`}
      src={breed.image_url}
      alt={`A ${breed.name}`}
      loading={eager ? 'eager' : 'lazy'}
      onError={() => setFailed(true)}
    />
  );
}
