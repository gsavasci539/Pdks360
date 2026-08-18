import { Stack } from 'expo-router';
import { View } from 'react-native';
import { useAuth } from '@/store/authStore';
import { useTheme } from '@/components/ui/ThemeProvider';

export default function AuthLayout() {
  const { token } = useAuth();
  const { colors } = useTheme();

  if (token) {
    return null; // Will redirect in the component
  }

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.canvas }
      }}
    >
      <Stack.Screen name="login" options={{ headerShown: false }} />
      <Stack.Screen name="register" options={{ headerShown: false }} />
      <Stack.Screen name="forgot-password" options={{ headerShown: false }} />
    </Stack>
  );
}
