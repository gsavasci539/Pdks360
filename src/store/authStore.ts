import { create } from 'zustand';
import * as SecureStore from 'expo-secure-store';
import { api, loginAPI } from '@/services/api';

interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  department?: string;
  position?: string;
  phone?: string;
  status?: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; message?: string }>;
  logout: () => Promise<void>;
  checkAuth: () => Promise<void>;
  updateUser: (user: Partial<User>) => void;
}

export const useAuth = create<AuthState>((set, get) => ({
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: true,

  login: async (email: string, password: string) => {
    try {
      const response = await loginAPI.login(email, password);
      
      if (response.token) {
        // Store token securely
        await SecureStore.setItemAsync('authToken', response.token);
        
        // Store user data
        const userData: User = {
          id: response.user?.id || response.user?.ID || '',
          email: response.user?.email || email,
          firstName: response.user?.firstName || response.user?.FirstName || '',
          lastName: response.user?.lastName || response.user?.LastName || '',
          department: response.user?.department || response.user?.Department,
          position: response.user?.position || response.user?.Position,
          phone: response.user?.phone || response.user?.Phone,
          status: response.user?.status || response.user?.Status || 'Aktif',
        };
        
        await SecureStore.setItemAsync('userData', JSON.stringify(userData));
        
        set({
          user: userData,
          token: response.token,
          isAuthenticated: true,
          isLoading: false,
        });
        
        return { success: true };
      } else {
        return { success: false, message: response.message || 'Giriş başarısız' };
      }
    } catch (error: any) {
      console.error('Login error:', error);
      return { 
        success: false, 
        message: error.response?.data?.message || error.message || 'Giriş başarısız' 
      };
    }
  },

  logout: async () => {
    try {
      await SecureStore.deleteItemAsync('authToken');
      await SecureStore.deleteItemAsync('userData');
      set({
        user: null,
        token: null,
        isAuthenticated: false,
        isLoading: false,
      });
    } catch (error) {
      console.error('Logout error:', error);
    }
  },

  checkAuth: async () => {
    try {
      const token = await SecureStore.getItemAsync('authToken');
      const userDataStr = await SecureStore.getItemAsync('userData');
      
      if (token && userDataStr) {
        const userData = JSON.parse(userDataStr);
        set({
          user: userData,
          token,
          isAuthenticated: true,
          isLoading: false,
        });
      } else {
        set({
          user: null,
          token: null,
          isAuthenticated: false,
          isLoading: false,
        });
      }
    } catch (error) {
      console.error('Check auth error:', error);
      set({
        user: null,
        token: null,
        isAuthenticated: false,
        isLoading: false,
      });
    }
  },

  updateUser: (userData: Partial<User>) => {
    const currentUser = get().user;
    if (currentUser) {
      const updatedUser = { ...currentUser, ...userData };
      set({ user: updatedUser });
      SecureStore.setItemAsync('userData', JSON.stringify(updatedUser));
    }
  },
}));
