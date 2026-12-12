import { useEffect } from 'react';

const SITE = 'The Pawfect Match';
const DEFAULT_DESCRIPTION =
  'Answer 10 quick questions and get matched with dog breeds that fit your home, schedule and family, with a clear reason for every match.';

const setMeta = (selector, attr, value) => {
  let el = document.head.querySelector(selector);
  if (!el) {
    el = document.createElement(selector.startsWith('link') ? 'link' : 'meta');
    const [, key, name] = selector.match(/\[(\w+)="([^"]+)"\]/);
    el.setAttribute(key, name);
    document.head.appendChild(el);
  }
  el.setAttribute(attr, value);
};

// Keeps the tab title, description and canonical link in step with the page.
export function usePageMeta({ title, description } = {}) {
  useEffect(() => {
    document.title = title ? `${title} | ${SITE}` : `${SITE}: find a dog breed that fits your life`;
    setMeta('meta[name="description"]', 'content', description || DEFAULT_DESCRIPTION);
    setMeta('link[rel="canonical"]', 'href', `${window.location.origin}${window.location.pathname}`);
  }, [title, description]);
}
