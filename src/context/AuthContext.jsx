import { createContext, useEffect, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { refreshSession, setAccessToken, setExpiredHandler } from '../services/api.js';
import { loginRequest, logoutRequest } from '../services/auth.service.js';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const queryClient = useQueryClient();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const clear = () => { setAccessToken(null); setUser(null); queryClient.clear(); };

  useEffect(() => {
    setExpiredHandler(clear);
    // Restores the session from the HTTP-only cookie after a reload.
    refreshSession().then((data) => setUser(data.user)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const login = async (values) => {
    const data = await loginRequest(values);
    setAccessToken(data.accessToken);
    setUser(data.user);
  };
  // Clears the screen only after the server has ended the session.
  const logout = async () => { await logoutRequest(); clear(); };
  const can = (module) => !!user?.permissions.includes(`${module}:view`);

  return <AuthContext.Provider value={{ user, loading, login, logout, can }}>{children}</AuthContext.Provider>;
}