import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

const isWeb = Platform.OS === 'web' || typeof (global as any).window !== 'undefined';

export const webStorage = {
  getItemAsync: async (key: string) => {
    if (isWeb) {
      try {
        const value = (global as any).localStorage?.getItem(key);
        return Promise.resolve(value);
      } catch {
        return Promise.resolve(null);
      }
    }
    return AsyncStorage.getItem(key);
  },
  setItemAsync: async (key: string, value: string) => {
    if (isWeb) {
      try {
        (global as any).localStorage?.setItem(key, value);
        return Promise.resolve();
      } catch {
        return Promise.resolve();
      }
    }
    return AsyncStorage.setItem(key, value);
  },
  deleteItemAsync: async (key: string) => {
    if (isWeb) {
      try {
        (global as any).localStorage?.removeItem(key);
        return Promise.resolve();
      } catch {
        return Promise.resolve();
      }
    }
    return AsyncStorage.removeItem(key);
  },
};
