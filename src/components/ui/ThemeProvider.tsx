import React, { createContext, useContext, useEffect, useState } from 'react';
import { useColorScheme } from 'react-native';
import { useTheme as useThemeStore } from '@/store/themeStore';

interface ThemeContextType {
  isDark: boolean;
  colors: typeof lightColors;
  toggleTheme: () => void;
  setThemeMode: (mode: 'light' | 'dark' | 'auto') => void;
}

const lightColors = {
  primary: '#2196f3',
  primaryDark: '#1976d2',
  secondary: '#e91e63',
  background: '#ffffff',
  surface: '#f5f5f5',
  text: '#000000',
  textSecondary: '#666666',
  border: '#e0e0e0',
  error: '#f44336',
  success: '#4caf50',
  warning: '#ff9800',
  info: '#2196f3',
};

const darkColors = {
  primary: '#2196f3',
  primaryDark: '#1976d2',
  secondary: '#e91e63',
  background: '#121212',
  surface: '#1e1e1e',
  text: '#ffffff',
  textSecondary: '#b0b0b0',
  border: '#333333',
  error: '#f44336',
  success: '#4caf50',
  warning: '#ff9800',
  info: '#2196f3',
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
