import { Link } from 'react-router-dom';
import { usePageMeta } from '../lib/usePageMeta';
import { commonOnly, useBreeds } from '../lib/useBreeds';
import { useMatchScores } from '../lib/useMatchScores';
import BreedCard from '../components/BreedCard';
import CollectionLinks from '../components/CollectionLinks';
import BreedPhoto from '../components/BreedPhoto';
import DogTag from '../components/DogTag';

const FEATURED = ['Labrador Retriever', 'Border Collie', 'Bichon Frisé', 'Greyhound'];

export default function Home() {
  usePageMeta({});
  const { breeds } = useBreeds();
  const { scores } = useMatchScores(breeds);
  const example = breeds.find((b) => b.name === 'Cavalier King Charles Spaniel' && b.image_url) || breeds.find((b) => b.image_url);
  const featured = FEATURED.map((name) => breeds.find((b) => b.name === name)).filter(Boolean);
  const shown = featured.length >= 3 ? featured : breeds.filter((b) => b.image_url).slice(0, 4);

  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <h1>Find the dog that fits the life you actually have.</h1>
          <p className="hero-lede">
            Answer 10 quick questions about your home, your schedule and your patience for dog hair.
            We'll match you with breeds that fit, and tell you why.
          </p>
          <div className="hero-actions">
            <Link to="/quiz" className="btn btn-primary">Take the 2-minute quiz</Link>
            <Link to="/breeds" className="btn btn-secondary">Browse breeds</Link>
          </div>
        </div>

        {example && (
          <figure className="hero-sample" aria-label="Example match result">
            <div className="kennel hero-card">
              <div className="hero-card-media">
                <BreedPhoto breed={example} className="hero-card-photo" eager />
                <div className="hero-card-tag"><DogTag score={94} /></div>
              </div>
              <div className="hero-card-body">
                <h2 className="hero-card-name">{example.name}</h2>
                <ul className="check-list small">
                  <li>Small enough to live comfortably in an apartment</li>
                  <li>Known for being patient and gentle with children</li>
                  <li>Content with a good daily walk and some play</li>
                </ul>
              </div>
            </div>
            <figcaption className="small muted">An example result. Yours will depend on your answers.</figcaption>
          </figure>
        )}
      </section>

      <section className="how" aria-labelledby="how-title">
        <div className="page how-inner">
          <h2 id="how-title">How matching works</h2>
          <ol className="how-steps">
            <li>
              <h3>Tell us about your life</h3>
              <p>Your space, how active you are, kids and other pets, allergies, and how much barking your neighbors will put up with.</p>
            </li>
            <li>
              <h3>We score every breed</h3>
              <p>Each breed is rated 1 to 5 on energy, shedding, grooming, barking, trainability and more. We compare those ratings to your answers.</p>
            </li>
            <li>
              <h3>See your matches and why</h3>
              <p>Each match lists what fits and what to think twice about, plus how to find that breed at shelters and rescues near you.</p>
            </li>
          </ol>
        </div>
      </section>

      <section className="page topics" aria-labelledby="topics-title">
        <h2 id="topics-title">Not ready for the quiz?</h2>
        <p className="muted">Start with a list of breeds that suit a home like yours.</p>
        <CollectionLinks />
      </section>

      {shown.length > 0 && (
        <section className="page" aria-labelledby="featured-title">
          <div className="section-head">
            <h2 id="featured-title">Meet a few breeds</h2>
            <Link to="/breeds">See all {commonOnly(breeds).length} breeds</Link>
          </div>
          <div className="breed-grid">
            {shown.map((b) => <BreedCard key={b.id} breed={b} match={scores.get(String(b.id))} />)}
          </div>
        </section>
      )}
    </>
  );
}
