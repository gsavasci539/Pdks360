import { create } from 'zustand';
import { webStorage } from '@/utils/storage';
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
  attendanceCount?: number;
  leaveCount?: number;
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
        await webStorage.setItemAsync('authToken', response.token);
        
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
        
        await webStorage.setItemAsync('userData', JSON.stringify(userData));
        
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
      return { 
        success: false, 
        message: error.response?.data?.message || error.message || 'Giriş başarısız' 
      };
    }
  },

  logout: async () => {
    try {
      await webStorage.deleteItemAsync('authToken');
      await webStorage.deleteItemAsync('userData');
      set({
        user: null,
        token: null,
        isAuthenticated: false,
        isLoading: false,
      });
    } catch (error) {
      // Silent fail - logout should succeed even if storage fails
    }
  },

  checkAuth: async () => {
    try {
      const token = await webStorage.getItemAsync('authToken');
      const userDataStr = await webStorage.getItemAsync('userData');
      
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
      webStorage.setItemAsync('userData', JSON.stringify(updatedUser));
    }
  },
}));
