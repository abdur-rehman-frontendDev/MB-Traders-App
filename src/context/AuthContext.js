import React, { createContext, useContext, useEffect, useState } from 'react';
import { apiRequest, getToken, setToken, clearToken } from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true); // true while checking for a saved session

  useEffect(() => {
    (async () => {
      try {
        const token = await getToken();
        if (token) {
          const data = await apiRequest('/auth/me');
          setUser(data.user);
          setIsAuthenticated(true);
        }
      } catch (err) {
        // Saved token is invalid/expired — clear it and fall back to login.
        await clearToken();
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const login = async (phone, password) => {
    const data = await apiRequest('/auth/login', {
      method: 'POST',
      body: { phone, password },
      auth: false,
    });
    await setToken(data.token);
    setUser(data.user);
    setIsAuthenticated(true);
    return data.user;
  };

  const register = async ({ name, phone, email, password }) => {
    const data = await apiRequest('/auth/register', {
      method: 'POST',
      body: { name, phone, email, password },
      auth: false,
    });
    await setToken(data.token);
    setUser(data.user);
    setIsAuthenticated(true);
    return data.user;
  };

  const logout = async () => {
    await clearToken();
    setUser(null);
    setIsAuthenticated(false);
  };

  return (
    <AuthContext.Provider value={{ user, isAuthenticated, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
