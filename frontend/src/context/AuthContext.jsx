import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authService } from '../services/authService';
import { userService } from '../services/userService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('token') || '');
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(!!localStorage.getItem('token'));
  const [error, setError] = useState(null);

  // Validate active session on mount or token change
  useEffect(() => {
    let isMounted = true;

    if (token) {
      setLoading(true);
      authService.getMe()
        .then(data => {
          if (isMounted) {
            setUser(data.user);
            setError(null);
          }
        })
        .catch(err => {
          if (isMounted) {
            console.error('Session validation error:', err);
            localStorage.removeItem('token');
            setToken('');
            setUser(null);
            setError(err.message);
          }
        })
        .finally(() => {
          if (isMounted) setLoading(false);
        });
    } else {
      setUser(null);
      setLoading(false);
    }

    return () => {
      isMounted = false;
    };
  }, [token]);

  // Listen for 401 expiration events emitted by apiRequest
  useEffect(() => {
    const handleAuthExpired = () => {
      setToken('');
      setUser(null);
      setError('Your session has expired. Please sign in again.');
    };

    window.addEventListener('flowforge:auth-expired', handleAuthExpired);
    return () => window.removeEventListener('flowforge:auth-expired', handleAuthExpired);
  }, []);

  const login = useCallback(async (email, password) => {
    setLoading(true);
    setError(null);
    try {
      const data = await authService.login(email, password);
      localStorage.setItem('token', data.token);
      setToken(data.token);
      setUser(data.user);
      return data;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const register = useCallback(async (name, email, password) => {
    setLoading(true);
    setError(null);
    try {
      const data = await authService.register(name, email, password);
      localStorage.setItem('token', data.token);
      setToken(data.token);
      setUser(data.user);
      return data;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('token');
    setToken('');
    setUser(null);
    setError(null);
  }, []);

  const updateProfile = useCallback(async (profileData) => {
    setLoading(true);
    try {
      const data = await userService.updateProfile(profileData);
      setUser(data.user);
      return data.user;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return (
    <AuthContext.Provider value={{
      user,
      token,
      loading,
      error,
      login,
      register,
      logout,
      updateProfile,
      setUser
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

