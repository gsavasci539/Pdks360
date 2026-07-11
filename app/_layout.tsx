import '../global.css';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { View } from 'react-native';
import { ThemeProvider } from '@/components/ui/ThemeProvider';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from '@/store/authStore';

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      cacheTime: 1000 * 60 * 10, // 10 minutes
      retry: 2,
      refetchOnWindowFocus: false,
    },
  },
});

export default function RootLayout() {
  const [loaded, error] = useFonts({
    'Roboto-Regular': require('@expo-google-fonts/roboto/Roboto_400Regular.ttf'),
    'Roboto-Medium': require('@expo-google-fonts/roboto/Roboto_500Medium.ttf'),
    'Roboto-Bold': require('@expo-google-fonts/roboto/Roboto_700Bold.ttf'),
  });

  // Expo Router uses Error Boundaries to catch errors in the navigation tree.
  useEffect(() => {
    if (error) throw error;
  }, [error]);

  useEffect(() => {
    if (loaded) {
      SplashScreen.hideAsync();
    }
  }, [loaded]);

  if (!loaded) {
    return null;
  }

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <AuthProvider>
          <RootLayoutNav />
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

function RootLayoutNav() {
  return (
    <>
      <StatusBar style="auto" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(auth)" options={{ headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen 
          name="attendance/[id]" 
          options={{ 
            title: 'Devam Detayı',
            headerShown: true,
            presentation: 'card'
          }} 
        />
        <Stack.Screen 
          name="employees/[id]" 
          options={{ 
            title: 'Personel Detayı',
            headerShown: true,
            presentation: 'card'
          }} 
        />
        <Stack.Screen 
          name="leave/[id]" 
          options={{ 
            title: 'İzin Detayı',
            headerShown: true,
            presentation: 'card'
          }} 
        />
        <Stack.Screen 
          name="reports/[type]" 
          options={{ 
            title: 'Raporlar',
            headerShown: true,
            presentation: 'card'
          }} 
        />
        <Stack.Screen 
          name="modal" 
          options={{ 
            presentation: 'modal',
            headerShown: false
          }} 
        />
      </Stack>
    </>
  );
}
