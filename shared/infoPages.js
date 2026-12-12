// Text for the About and Privacy pages. Used by the React pages and by the
// prerender script, so the static HTML and the app always say the same thing.
import { CONTACT_EMAIL } from './contact.js';

export const ABOUT = {
  slug: 'about',
  title: 'About Breed & Me',
  description: 'What Breed & Me is, where its breed information comes from, how it is paid for and how to reach us.',
  sections: [
    {
      heading: 'What Breed & Me is',
      paras: [
        'Breed & Me is a free quiz and breed guide. It helps you find dog breeds that suit your home, schedule and family before you adopt or buy, and it explains every match in plain language, including the reasons a breed might be a struggle for you.',
      ],
    },
    {
      heading: 'Where the breed information comes from',
      paras: [
        'Breed details and photos come from The Dog API. Trait ratings such as energy, shedding and barking come from API Ninjas where they are available. For other breeds, we estimate the ratings from the breed\'s temperament, and the breed page tells you when a rating is estimated.',
        'Ratings describe a breed in general. Every dog is an individual, so spend time with the dog and talk to a vet, shelter or breeder before you decide.',
      ],
    },
    {
      heading: 'Who makes it',
      paras: ['Breed & Me is built and run by Krystin Fields, an independent developer.'],
    },
    {
      id: 'partners',
      heading: 'How the site is paid for',
      paras: [
        'The quiz and breed guide are free. Some pages include partner links, such as a link to get a pet insurance quote. If you sign up through one, we may earn a commission at no extra cost to you.',
        'Partners never pay for placement. Quiz results and breed lists are ranked only from the breed ratings and your answers.',
      ],
    },
    {
      heading: 'Contact',
      paras: [`Questions, ideas or a breed we got wrong? Email ${CONTACT_EMAIL}.`],
    },
  ],
};

export const PRIVACY = {
  slug: 'privacy',
  title: 'Privacy policy',
  description: 'What Breed & Me collects, why, who it is shared with and how to delete your account.',
  updated: 'December 12, 2026',
  sections: [
    {
      paras: [
        'This policy explains what Breed & Me collects and what you can do about it. In short: you can take the quiz without an account, we don\'t sell your information, and we don\'t show third-party ads.',
      ],
    },
    {
      heading: 'Using the site without an account',
      paras: [
        'Your quiz answers, your compare list and any ZIP code you enter are saved in your browser so they are still there when you come back. They are not sent to us. You can remove them by clearing this site\'s data in your browser.',
        'If you share your results, the link contains your quiz answers so the other person sees the same results. It contains nothing that identifies you.',
      ],
    },
    {
      heading: 'If you create an account',
      paras: [
        'Sign-in is handled by Firebase Authentication from Google. We keep your email address, your display name and, if you sign in with Google, the name and photo on your Google account.',
        'Matches you save and any profile photo you upload are stored in Google Cloud Firestore. Only you can read them.',
      ],
    },
    {
      heading: 'Analytics',
      paras: [
        'We use PostHog to count visits and see which features get used, such as how many people finish the quiz or click a link. PostHog stores an anonymous identifier in your browser. We never send your name or email to PostHog. If your browser sends a Do Not Track signal, analytics are switched off.',
      ],
    },
    {
      heading: 'Partner and outside links',
      paras: [
        'When you click a partner link, such as a pet insurance quote, the partner may set its own cookie so it can tell that you came from Breed & Me. Their privacy policy applies on their site.',
        'Adoption links open Google Search or Google Maps with the breed and your ZIP code in the search.',
      ],
    },
    {
      heading: 'Who we share information with',
      paras: [
        'Only the services that run the site: Google Firebase (sign-in and saved data), Vercel (website hosting), Render (breed data server) and PostHog (analytics). Like most hosts, they may keep standard logs such as IP addresses. We don\'t sell or rent your information to anyone.',
      ],
    },
    {
      heading: 'Deleting your account',
      paras: [
        `Email ${CONTACT_EMAIL} from the address on your account and we will delete your account, saved matches and photo within 30 days.`,
      ],
    },
    {
      heading: 'Children',
      paras: ['Breed & Me is not meant for children under 13, and we don\'t knowingly collect their information.'],
    },
    {
      heading: 'Changes',
      paras: [`If this policy changes, we'll update the date at the top. Questions? Email ${CONTACT_EMAIL}.`],
    },
  ],
};

export const INFO_PAGES = [ABOUT, PRIVACY];
