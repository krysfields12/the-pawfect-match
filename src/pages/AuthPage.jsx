import { useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, signInWithPopup } from 'firebase/auth';
import { auth, googleProvider } from '../firebase';
import { useAuth } from '../lib/AuthContext';

const MESSAGES = {
  'auth/invalid-credential': 'That email and password don’t match. Check them and try again.',
  'auth/wrong-password': 'That email and password don’t match. Check them and try again.',
  'auth/user-not-found': 'No account uses that email. Create one instead.',
  'auth/email-already-in-use': 'An account already uses that email. Sign in instead.',
  'auth/weak-password': 'Use a password with at least 6 characters.',
  'auth/invalid-email': 'Enter a valid email address.',
  'auth/too-many-requests': 'Too many attempts. Wait a minute, then try again.',
  'auth/popup-closed-by-user': 'The Google window closed before you finished signing in.',
};

// Only allow redirects to pages inside this app.
const safeNext = (next) => (next && next.startsWith('/') && !next.startsWith('//') ? next : '/');

export default function AuthPage({ mode }) {
  const isSignup = mode === 'signup';
  const [params] = useSearchParams();
  const next = safeNext(params.get('next'));
  const navigate = useNavigate();
  const { user, ready } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (ready && user) return <Navigate to={next} replace />;

  const run = async (action) => {
    setBusy(true);
    setError('');
    try {
      await action();
      navigate(next, { replace: true });
    } catch (err) {
      setError(MESSAGES[err.code] || 'Something went wrong. Try again.');
    } finally {
      setBusy(false);
    }
  };

  const submit = (e) => {
    e.preventDefault();
    run(() =>
      isSignup
        ? createUserWithEmailAndPassword(auth, email, password)
        : signInWithEmailAndPassword(auth, email, password)
    );
  };

  const otherLink = `${isSignup ? '/login' : '/register'}${next !== '/' ? `?next=${encodeURIComponent(next)}` : ''}`;

  return (
    <div className="page auth-page">
      <div className="kennel auth-card">
        <h1 className="h2">{isSignup ? 'Create your account' : 'Sign in'}</h1>
        <p className="muted">
          {isSignup ? 'Save your matches and come back to them any time.' : 'Welcome back. Your saved matches are waiting.'}
        </p>

        <button type="button" className="btn btn-secondary auth-google" disabled={busy} onClick={() => run(() => signInWithPopup(auth, googleProvider))}>
          Continue with Google
        </button>

        <div className="auth-divider"><span>or use email</span></div>

        <form onSubmit={submit} noValidate>
          <div className="field">
            <label htmlFor="auth-email">Email</label>
            <input id="auth-email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>
          <div className="field">
            <label htmlFor="auth-password">Password</label>
            <input
              id="auth-password"
              type="password"
              autoComplete={isSignup ? 'new-password' : 'current-password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            {isSignup && <span className="small muted">At least 6 characters.</span>}
          </div>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button type="submit" className="btn btn-primary auth-submit" disabled={busy}>
            {busy ? 'One moment…' : isSignup ? 'Create account' : 'Sign in'}
          </button>
        </form>

        <p className="small auth-switch">
          {isSignup ? 'Already have an account? ' : 'New here? '}
          <Link to={otherLink}>{isSignup ? 'Sign in' : 'Create an account'}</Link>
        </p>
      </div>
    </div>
  );
}
