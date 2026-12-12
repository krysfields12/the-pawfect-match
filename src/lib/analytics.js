// Product analytics with PostHog. Does nothing unless VITE_POSTHOG_KEY is set,
// and the library is only downloaded when it is.
// Never send names, emails or other personal details in event properties.
const KEY = import.meta.env.VITE_POSTHOG_KEY;
const HOST = import.meta.env.VITE_POSTHOG_HOST || 'https://us.i.posthog.com';

let client = null;
let loading = null;
const queue = [];

const load = () => {
  if (!KEY || typeof window === 'undefined') return null;
  if (!loading) {
    loading = import('posthog-js').then(({ default: posthog }) => {
      posthog.init(KEY, {
        api_host: HOST,
        capture_pageview: false, // sent on route changes instead (see trackPageview)
        capture_pageleave: true,
        person_profiles: 'identified_only', // anonymous visitors don't create person records
        respect_dnt: true,
        autocapture: false,
      });
      client = posthog;
      queue.splice(0).forEach(([event, props]) => client.capture(event, props));
      return client;
    });
  }
  return loading;
};

export const track = (event, props = {}) => {
  if (!KEY) return;
  if (client) client.capture(event, props);
  else {
    queue.push([event, props]);
    load();
  }
};

export const trackPageview = (path) => track('$pageview', { $current_url: window.location.origin + path });
