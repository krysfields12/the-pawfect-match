import { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../firebase';
import { apiFetch } from './api';

const AuthContext = createContext({ user: null, isAdmin: false, ready: false });

export function AuthProvider({ children }) {
  const [state, setState] = useState({ user: null, isAdmin: false, ready: false });

  useEffect(() => {
    return onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setState({ user: null, isAdmin: false, ready: true });
        return;
      }
      setState({ user, isAdmin: false, ready: true });
      try {
        const data = await apiFetch('/api/admin-check', { auth: true });
        setState({ user, isAdmin: Boolean(data?.isAdmin), ready: true });
      } catch {
        // 403 means "not an admin"; anything else we treat the same way.
      }
    });
  }, []);

  return <AuthContext.Provider value={state}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);
