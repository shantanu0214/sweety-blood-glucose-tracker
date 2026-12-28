import { createContext, useContext, useEffect, useState } from 'react';
import { api, TOKEN_KEY } from '../api';
import { useToast } from './ToastContext';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const notify = useToast();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(() => !!localStorage.getItem(TOKEN_KEY));

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY);
    setUser(null);
  };

  useEffect(() => {
    const expired = () => { logout(); notify('Your session ended. Log in again.', 'error'); };
    window.addEventListener('session-expired', expired);
    if (localStorage.getItem(TOKEN_KEY)) {
      api.me().then((data) => setUser(data.user))
        .catch((err) => err.status !== 401 && notify(err.message, 'error'))
        .finally(() => setLoading(false));
    }
    return () => window.removeEventListener('session-expired', expired);
  }, [notify]);

  const login = async (credentials) => {
    const data = await api.login(credentials);
    localStorage.setItem(TOKEN_KEY, data.token);
    setUser(data.user);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>{children}</AuthContext.Provider>
  );
}
