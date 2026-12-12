export const CONTACT_EMAIL = 'hello@breedandme.com';

export function contactHref(subject) {
  return subject
    ? `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}`
    : `mailto:${CONTACT_EMAIL}`;
}
