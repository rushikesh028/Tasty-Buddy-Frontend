import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import { toast } from 'react-toastify';
import * as authService from '../services/authService';
import { setUnauthorizedHandler, tokenStore } from '../services/api';
import { STORAGE_KEYS } from '../utils/constants';

export const AuthContext = createContext(null);

function decodeJwt(token) {
  try {
    const part = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(decodeURIComponent(escape(atob(part))));
  } catch {
    return null;
  }
}

function isExpired(token) {
  const exp = decodeJwt(token)?.exp;
  return typeof exp === 'number' && exp * 1000 < Date.now();
}

function readUser() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.user));
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => {
    const t = tokenStore.get();
    if (t && isExpired(t)) {
      tokenStore.clear();
      return null;
    }
    return t;
  });
  const [user, setUser] = useState(() => (tokenStore.get() ? readUser() : null));

  const logout = useCallback((silent = false) => {
    tokenStore.clear();
    localStorage.removeItem(STORAGE_KEYS.user);
    setToken(null);
    setUser(null);
    if (silent !== true) toast.info('You have been logged out.');
  }, []);

  // Any 401 from the API logs the user out once, centrally.
  useEffect(() => {
    setUnauthorizedHandler(() => {
      logout(true);
      toast.warn('Session expired. Please log in again.');
    });
    return () => setUnauthorizedHandler(null);
  }, [logout]);

  const login = useCallback(async ({ email, password }) => {
    const data = await authService.login({ email, password });
    // The only response property the existing backend is known to return is `token`.
    if (!data || typeof data.token !== 'string' || !data.token) {
      throw new Error('Login failed: the server did not return a token.');
    }
    tokenStore.set(data.token);
    // Display info comes from the JWT claims when present, else the email typed in.
    const claims = decodeJwt(data.token) || {};
    const nextUser = {
      email: claims.email || claims.sub || email,
      name: claims.name || '',
    };
    localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(nextUser));
    setToken(data.token);
    setUser(nextUser);
    return nextUser;
  }, []);

  const register = useCallback((form) => authService.register(form), []);

  const value = useMemo(
    () => ({ token, user, isAuthenticated: Boolean(token), login, register, logout }),
    [token, user, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
