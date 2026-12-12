import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { signOut } from 'firebase/auth';
import { auth } from '../firebase';
import { useAuth } from '../lib/AuthContext';

export default function Navbar() {
  const { user, isAdmin } = useAuth();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  const handleSignOut = async () => {
    await signOut(auth);
    navigate('/');
  };

  return (
    <header className="site-header">
      <nav className="nav" aria-label="Main">
        <Link to="/" className="nav-logo">
          <span className="nav-logo-tag" aria-hidden="true" />
          The Pawfect Match
        </Link>

        <button
          className="nav-toggle"
          aria-expanded={open}
          aria-controls="nav-links"
          onClick={() => setOpen((o) => !o)}
        >
          <span className="sr-only">Menu</span>
          <span className="nav-toggle-bar" />
          <span className="nav-toggle-bar" />
        </button>

        <div id="nav-links" className={`nav-links${open ? ' open' : ''}`}>
          <NavLink to="/breeds" end>Breeds</NavLink>
          <NavLink to="/best-dogs">Breed lists</NavLink>
          {user && <NavLink to="/matches">My matches</NavLink>}
          {user && <NavLink to="/account">Account</NavLink>}
          {isAdmin && <NavLink to="/admin">Admin</NavLink>}
          {user ? (
            <button className="btn btn-quiet nav-signout" onClick={handleSignOut}>Sign out</button>
          ) : (
            <NavLink to="/login">Sign in</NavLink>
          )}
          <Link to="/quiz" className="btn btn-primary btn-sm nav-cta">Take the quiz</Link>
        </div>
      </nav>
    </header>
  );
}
