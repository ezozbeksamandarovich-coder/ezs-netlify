import { create } from 'zustand';
import { authAPI } from './api';

export const useAuthStore = create((set) => ({
  user: null,
  token: null,
  loading: false,
  error: null,

  initializeFromStorage: () => {
    const storedUser = localStorage.getItem('user');
    const storedToken = localStorage.getItem('auth_token');
    if (storedUser && storedToken) {
      set({
        user: JSON.parse(storedUser),
        token: storedToken
      });
    }
  },

  signup: async (username, email, password, passwordConfirm) => {
    set({ loading: true, error: null });
    try {
      const response = await authAPI.signup({
        username,
        email,
        password,
        passwordConfirm
      });
      
      const { user, token } = response.data;
      localStorage.setItem('user', JSON.stringify(user));
      localStorage.setItem('auth_token', token);
      
      set({ user, token, loading: false });
      return user;
    } catch (error) {
      const message = error.response?.data?.error || 'Signup failed';
      set({ error: message, loading: false });
      throw new Error(message);
    }
  },

  login: async (email, password) => {
    set({ loading: true, error: null });
    try {
      const response = await authAPI.login({ email, password });
      const { user, token } = response.data;
      
      localStorage.setItem('user', JSON.stringify(user));
      localStorage.setItem('auth_token', token);
      
      set({ user, token, loading: false });
      return user;
    } catch (error) {
      const message = error.response?.data?.error || 'Login failed';
      set({ error: message, loading: false });
      throw new Error(message);
    }
  },

  logout: async () => {
    try {
      await authAPI.logout();
    } catch (error) {
      console.error('Logout error:', error);
    }
    
    localStorage.removeItem('user');
    localStorage.removeItem('auth_token');
    set({ user: null, token: null, error: null });
  },

  getMe: async () => {
    set({ loading: true });
    try {
      const response = await authAPI.getMe();
      const { user } = response.data;
      
      localStorage.setItem('user', JSON.stringify(user));
      set({ user, loading: false });
      return user;
    } catch (error) {
      localStorage.removeItem('user');
      localStorage.removeItem('auth_token');
      set({ user: null, token: null, loading: false });
      throw error;
    }
  },

  clearError: () => set({ error: null }),
}));
