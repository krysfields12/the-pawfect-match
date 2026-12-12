import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <p>
          The Pawfect Match helps you find a breed that fits your life before you meet your dog.
          Every dog is an individual, so spend time with one before you bring it home.
        </p>
        <nav aria-label="Footer">
          <Link to="/breeds">Breeds</Link>
          <Link to="/quiz">Quiz</Link>
          <Link to="/best-dogs">Breed lists</Link>
          <a href="https://www.thedogapi.com/" target="_blank" rel="noreferrer">Breed photos: The Dog API</a>
        </nav>
      </div>
    </footer>
  );
}
