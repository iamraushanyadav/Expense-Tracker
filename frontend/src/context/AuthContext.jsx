import React, { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services/api';

const AuthContext = createContext();

const readStoredUser = () => {
  try {
    return JSON.parse(localStorage.getItem('userInfo')) || null;
  } catch {
    return null;
  }
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(readStoredUser);
  const [loading, setLoading] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);

  const saveUser = (next) => {
    setUser(next);
    next ? localStorage.setItem('userInfo', JSON.stringify(next)) : localStorage.removeItem('userInfo');
  };

  useEffect(() => {
    const verify = async () => {
      if (user?.token) {
        try {
          const res = await authService.getProfile();
          if (res.success) saveUser({ ...user, ...res.data });
        } catch (err) {
          if (err.response?.status === 401) saveUser(null);
        }
      }
      setAuthChecked(true);
    };
    verify();

    const onLogout = () => saveUser(null);
    window.addEventListener('auth:logout', onLogout);
    return () => window.removeEventListener('auth:logout', onLogout);
  }, []);

  const authRequest = async (fn, fallbackMsg, merge = false) => {
    setLoading(true);
    try {
      const res = await fn();
      if (res.success && res.data) {
        const next = merge ? { ...user, ...res.data } : res.data;
        saveUser(next);
        return { success: true, user: next };
      }
      return { success: false, message: res.message || fallbackMsg };
    } catch (err) {
      return { success: false, message: err.response?.data?.message || fallbackMsg };
    } finally {
      setLoading(false);
    }
  };

  const login = (email, password) =>
    authRequest(() => authService.login({ email, password }), 'Login failed. Please check your credentials.');

  const register = (name, email, password, confirmPassword) =>
    authRequest(() => authService.register({ name, email, password, confirmPassword }), 'Registration failed. Please try again.');

  const updateProfile = (profileData) =>
    authRequest(() => authService.updateProfile(profileData), 'Failed to update profile', true);

  const changePassword = async (passwordData) => {
    try {
      return await authService.changePassword(passwordData);
    } catch (err) {
      return { success: false, message: err.response?.data?.message || 'Failed to change password' };
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user?.token,
        loading,
        authChecked,
        login,
        register,
        logout: () => saveUser(null),
        updateProfile,
        changePassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
};
