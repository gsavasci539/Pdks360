import React, { createContext, useContext, useEffect, useState } from 'react';
import { useColorScheme } from 'react-native';
import { useTheme as useThemeStore } from '@/store/themeStore';

// Design System Tokens
const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
};

const borderRadius = {
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  xxl: 20,
  xxxl: 24,
  round: 9999,
};

const shadows = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 8,
  },
  xl: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 12,
  },
};

interface ThemeContextType {
  isDark: boolean;
  colors: typeof lightColors;
  spacing: typeof spacing;
  borderRadius: typeof borderRadius;
  shadows: typeof shadows;
  toggleTheme: () => void;
  setThemeMode: (mode: 'light' | 'dark' | 'auto') => void;
}

const lightColors = {
  primary: '#008272',
  primaryDark: '#006b5e',
  secondary: '#e91e63',
  background: '#ffffff',
  surface: '#ffffff',
  canvas: '#f8fafc',
  text: '#111827',
  textSecondary: '#6b7280',
  border: '#e5e7eb',
  error: '#ef4444',
  success: '#10b981',
  warning: '#f59e0b',
  info: '#3b82f6',
};

const darkColors = {
  primary: '#008272',
  primaryDark: '#006b5e',
  secondary: '#e91e63',
  background: '#121212',
  surface: '#1e1e1e',
  canvas: '#0f172a',
  text: '#ffffff',
  textSecondary: '#b0b0b0',
  border: '#333333',
  error: '#ef4444',
  success: '#10b981',
  warning: '#f59e0b',
  info: '#3b82f6',
};

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const systemColorScheme = useColorScheme();
  const { themeMode, isDark, setThemeMode, toggleTheme } = useThemeStore();
  const [currentIsDark, setCurrentIsDark] = useState(false);

  useEffect(() => {
    let dark = false;
    if (themeMode === 'dark') {
      dark = true;
    } else if (themeMode === 'light') {
      dark = false;
    } else {
      dark = systemColorScheme === 'dark';
    }
    setCurrentIsDark(dark);
  }, [themeMode, systemColorScheme]);

  const colors = currentIsDark ? darkColors : lightColors;

  return (
    <ThemeContext.Provider
      value={{
        isDark: currentIsDark,
        colors,
        spacing,
        borderRadius,
        shadows,
        toggleTheme,
        setThemeMode,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return context;
};
