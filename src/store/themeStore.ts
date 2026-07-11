import { create } from 'zustand';
import * as SecureStore from 'expo-secure-store';

type ThemeMode = 'light' | 'dark' | 'auto';

interface ThemeState {
  themeMode: ThemeMode;
  isDark: boolean;
  setThemeMode: (mode: ThemeMode) => Promise<void>;
  toggleTheme: () => Promise<void>;
}

export const useTheme = create<ThemeState>((set, get) => ({
  themeMode: 'auto',
  isDark: false,

  setThemeMode: async (mode: ThemeMode) => {
    await SecureStore.setItemAsync('themeMode', mode);
    
    let isDark = false;
    if (mode === 'dark') {
      isDark = true;
    } else if (mode === 'auto') {
      // In a real app, you'd check system preference here
      isDark = false;
    }
    
    set({ themeMode: mode, isDark });
  },

  toggleTheme: async () => {
    const { isDark } = get();
    const newMode: ThemeMode = isDark ? 'light' : 'dark';
    await get().setThemeMode(newMode);
  },
}));
