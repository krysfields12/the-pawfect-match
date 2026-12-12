import { BrowserRouter, Navigate, Route, Routes, useLocation, useParams } from 'react-router-dom';
import { lazy, Suspense, useEffect } from 'react';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { AuthProvider } from './lib/AuthContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import CompareBar from './components/CompareBar';
import { trackPageview } from './lib/analytics';

// Pages most visitors never open are loaded on demand.
const MyMatches = lazy(() => import('./pages/MyMatches'));
const AuthPage = lazy(() => import('./pages/AuthPage'));
const Account = lazy(() => import('./pages/Account'));
const Admin = lazy(() => import('./pages/Admin'));
const Compare = lazy(() => import('./pages/Compare'));
const NotFound = lazy(() => import('./pages/NotFound'));
const Collection = lazy(() => import('./pages/Collection'));
const CollectionIndex = lazy(() => import('./pages/CollectionIndex'));
import Home from './pages/Home';
import Breeds from './pages/Breeds';
import BreedProfile from './pages/BreedProfile';
import Quiz from './pages/Quiz';
import Results from './pages/Results';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
    trackPageview(pathname);
  }, [pathname]);
  return null;
}

// Shared result links (/match/beagle?answers) open the full results.
function SharedMatchRedirect() {
  const { search } = useLocation();
  return <Navigate to={`/results${search}`} replace />;
}

// Old /breed/:id links keep working.
function LegacyBreedRedirect() {
  const { id } = useParams();
  return <Navigate to={`/breeds/${id}`} replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <ScrollToTop />
        <a href="#main" className="skip-link">Skip to content</a>
        <Navbar />
        <main id="main">
          <Suspense fallback={<p className="loading">Loading…</p>}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/breeds" element={<Breeds />} />
              <Route path="/breeds/:id" element={<BreedProfile />} />
              <Route path="/breed/:id" element={<LegacyBreedRedirect />} />
              <Route path="/quiz" element={<Quiz />} />
              <Route path="/results" element={<Results />} />
            <Route path="/match/:slug" element={<SharedMatchRedirect />} />
              <Route path="/matches" element={<MyMatches />} />
              <Route path="/login" element={<AuthPage mode="signin" />} />
              <Route path="/register" element={<AuthPage mode="signup" />} />
              <Route path="/account" element={<Account />} />
              <Route path="/admin" element={<Admin />} />
              <Route path="/compare" element={<Compare />} />
              <Route path="/best-dogs" element={<CollectionIndex />} />
              <Route path="/best-dogs/:topic" element={<Collection />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </main>
        <Footer />
        <CompareBar />
        <ToastContainer position="bottom-center" autoClose={3500} />
      </BrowserRouter>
    </AuthProvider>
  );
}
