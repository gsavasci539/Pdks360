import { create } from 'zustand';
import { webStorage } from '@/utils/storage';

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
    await webStorage.setItemAsync('themeMode', mode);
    
    let isDark = false;
    if (mode === 'dark') {
      isDark = true;
    } else if (mode === 'light') {
      isDark = false;
    } else {
      // auto mode - will be handled by ThemeProvider based on system preference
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
