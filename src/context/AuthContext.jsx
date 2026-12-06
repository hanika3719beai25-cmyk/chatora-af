import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { loadJSON, saveJSON } from '../utils/storage';

// NOTE: front-end only demo authentication. Accounts live in localStorage and
// passwords are NOT hashed - a real deployment needs a backend.
const USERS_KEY = 'chatora_users';
const SESSION_KEY = 'chatora_session';

export const DEMO_USER = {
  name: 'Yashika Garg',
  email: 'yashika@example.com',
  password: 'demo123',
  phone: '+91 83601 82961',
  address: 'Chitkara University, Punjab',
};

const AuthContext = createContext(null);

function readUsers() {
  const stored = loadJSON(USERS_KEY, []);
  const list = Array.isArray(stored) ? stored : [];
  return list.some((u) => u.email === DEMO_USER.email) ? list : [DEMO_USER, ...list];
}

export function AuthProvider({ children }) {
  const [users, setUsers] = useState(readUsers);
  const [sessionEmail, setSessionEmail] = useState(() => loadJSON(SESSION_KEY, null));

  useEffect(() => saveJSON(USERS_KEY, users), [users]);
  useEffect(() => saveJSON(SESSION_KEY, sessionEmail), [sessionEmail]);

  const user = useMemo(() => {
    const found = users.find((u) => u.email === sessionEmail);
    if (!found) return null;
    const { password: _password, ...safe } = found; // never expose the password to components
    return safe;
  }, [users, sessionEmail]);

  const login = useCallback(
    (email, password) => {
      const key = email.trim().toLowerCase();
      const found = users.find((u) => u.email === key);
      if (!found) return { ok: false, error: 'No account found for this email. Please register first.' };
      if (found.password !== password) return { ok: false, error: 'Incorrect password. Please try again.' };
      setSessionEmail(key);
      return { ok: true };
    },
    [users]
  );

  const register = useCallback(
    ({ name, email, password }) => {
      const key = email.trim().toLowerCase();
      if (users.some((u) => u.email === key)) return { ok: false, error: 'An account with this email already exists.' };
      setUsers((prev) => [...prev, { name: name.trim(), email: key, password, phone: '', address: '' }]);
      setSessionEmail(key);
      return { ok: true };
    },
    [users]
  );

  const logout = useCallback(() => setSessionEmail(null), []);

  const updateProfile = useCallback(
    (patch) => setUsers((prev) => prev.map((u) => (u.email === sessionEmail ? { ...u, ...patch } : u))),
    [sessionEmail]
  );

  const value = useMemo(
    () => ({ user, isAuthenticated: Boolean(user), login, register, logout, updateProfile }),
    [user, login, register, logout, updateProfile]
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
