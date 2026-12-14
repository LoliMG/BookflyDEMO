import { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../helpers/api';

const AuthContext = createContext(null);

/** Quién tiene la sesión abierta (user = null si nadie). La sesión vive en una cookie que solo ve el servidor. */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState('loading'); // 'loading' | 'ready'

  useEffect(() => {
    api('/auth/me')
      .then(setUser) // null si no hay sesión
      .catch(() => setUser(null))
      .finally(() => setStatus('ready'));
  }, []);

  const login = async (body) => setUser(await api('/auth/login', { method: 'POST', body }));
  const register = async (body) => setUser(await api('/auth/register', { method: 'POST', body }));
  const logout = async () => {
    await api('/auth/logout', { method: 'POST' });
    setUser(null);
  };

  // setUser: para las páginas que cambian la cuenta (Cuenta, reactivar, nueva contraseña)
  return <AuthContext.Provider value={{ user, status, login, register, logout, setUser }}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);
