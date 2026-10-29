import React, { createContext, useContext, useState, useEffect } from 'react';
import apiClient from '../api/client';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('stayhub_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('stayhub_token') || null);
  const [loading, setLoading] = useState(false);

  const login = async (phoneOrEmail, password) => {
    setLoading(true);
    try {
      const res = await apiClient.post('/auth/login', { phoneOrEmail, password });
      if (res.success) {
        const authData = res.data;
        setToken(authData.accessToken);
        setUser(authData);
        localStorage.setItem('stayhub_token', authData.accessToken);
        localStorage.setItem('stayhub_user', JSON.stringify(authData));
        // Reset previously selected branch so user is always prompted to pick their branch
        localStorage.removeItem('stayhub_selected_property_id');
        return { success: true };
      }
      return { success: false, message: res.message };
    } catch (err) {
      return { success: false, message: err.message || 'Login failed' };
    } finally {
      setLoading(false);
    }
  };

  const registerOwner = async (data) => {
    setLoading(true);
    try {
      const res = await apiClient.post('/auth/register-owner', data);
      if (res.success) {
        const authData = res.data;
        setToken(authData.accessToken);
        setUser(authData);
        localStorage.setItem('stayhub_token', authData.accessToken);
        localStorage.setItem('stayhub_user', JSON.stringify(authData));
        return { success: true };
      }
      return { success: false, message: res.message };
    } catch (err) {
      return { success: false, message: err.message || 'Registration failed' };
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('stayhub_token');
    localStorage.removeItem('stayhub_user');
    localStorage.removeItem('stayhub_selected_property_id');
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, registerOwner, logout, isAuthenticated: !!token }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
