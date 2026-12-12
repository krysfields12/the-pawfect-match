import { Link } from 'react-router-dom';
import { CONTACT_EMAIL, contactHref } from '../../shared/contact.js';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <p>
          Breed &amp; Me helps you find a breed that fits your life before you meet your dog.
          Every dog is an individual, so spend time with one before you bring it home.
        </p>
        <p className="footer-contact">
          Questions, ideas or a breed we got wrong?{' '}
          <a href={contactHref()}>{CONTACT_EMAIL}</a>
        </p>
        <nav aria-label="Footer">
          <Link to="/breeds">Breeds</Link>
          <Link to="/quiz">Quiz</Link>
          <Link to="/best-dogs">Breed lists</Link>
          <Link to="/about">About</Link>
          <Link to="/privacy">Privacy</Link>
          <a href="https://www.thedogapi.com/" target="_blank" rel="noreferrer">Breed photos: The Dog API</a>
        </nav>
      </div>
    </footer>
  );
}
