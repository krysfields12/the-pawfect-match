import { Link } from 'react-router-dom';
import { usePageMeta } from '../lib/usePageMeta';
import { CONTACT_EMAIL, contactHref } from '../../shared/contact.js';

// Turns the contact address inside a paragraph into a mail link.
function Para({ text }) {
  const parts = text.split(CONTACT_EMAIL);
  return (
    <p>
      {parts.map((part, i) => (
        <span key={i}>
          {part}
          {i < parts.length - 1 && <a href={contactHref()}>{CONTACT_EMAIL}</a>}
        </span>
      ))}
    </p>
  );
}

export default function InfoPage({ page }) {
  usePageMeta({ title: page.title, description: page.description });
  return (
    <div className="page page-narrow info-page">
      <header className="page-head">
        <h1>{page.title}</h1>
        {page.updated && <p className="small muted">Last updated {page.updated}</p>}
      </header>
      {page.sections.map((s, i) => (
        <section key={s.heading || i} id={s.id}>
          {s.heading && <h2 className="h3">{s.heading}</h2>}
          {s.paras.map((p) => <Para key={p} text={p} />)}
        </section>
      ))}
      <p className="info-cta">
        <Link to="/quiz" className="btn btn-primary">Take the quiz</Link>
      </p>
    </div>
  );
}
