import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '@/store/authStore';
import { useBiometricAuth } from '@/hooks/useBiometricAuth';
import { Button, Card, Input } from '@/components/ui';
import { MaterialIcons } from '@expo/vector-icons';
import * as SecureStore from 'expo-secure-store';

export default function LoginScreen() {
  const router = useRouter();
  const { login, loading } = useAuth();
  const { isBiometricAvailable, authenticateBiometric } = useBiometricAuth();
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async () => {
    if (!email || !password) {
      setError('Lütfen e-posta ve şifre giriniz');
      return;
    }

    setError('');
    
    try {
      const result = await login(email, password);
      
      if (result.success) {
        if (rememberMe) {
          await SecureStore.setItemAsync('rememberedEmail', email);
        } else {
          await SecureStore.deleteItemAsync('rememberedEmail');
        }
        router.replace('/(tabs)');
      } else {
        setError(result.message || 'Giriş başarısız');
      }
    } catch (err) {
      setError('Giriş sırasında bir hata oluştu');
      console.error('Login error:', err);
    }
  };

  const handleBiometricLogin = async () => {
    try {
      const rememberedEmail = await SecureStore.getItemAsync('rememberedEmail');
      if (!rememberedEmail) {
        Alert.alert('Biyometrik Giriş', 'Önce biyometrik giriş için kayıt olmalısınız');
        return;
      }

      const biometricResult = await authenticateBiometric();
      if (biometricResult.success) {
        // For biometric login, you'd need to store a biometric token separately
        // This is a simplified version
        setEmail(rememberedEmail);
        Alert.alert('Biyometrik Doğrulama', 'Lütfen şifrenizi giriniz');
      }
    } catch (err) {
      console.error('Biometric auth error:', err);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      className="flex-1 bg-gray-50"
    >
      <ScrollView
        contentContainerClassName="flex-1 justify-center p-6"
        keyboardShouldPersistTaps="handled"
      >
        <View className="items-center mb-8">
          <View className="w-24 h-24 bg-primary-500 rounded-full items-center justify-center mb-4">
            <MaterialIcons name="person" size={48} color="white" />
          </View>
          <Text className="text-2xl font-bold text-gray-900">PDKS Giriş</Text>
          <Text className="text-gray-600 mt-2">Personel Devam Kontrol Sistemi</Text>
        </View>

        <Card className="p-6 mb-4">
          <Input
            label="E-posta"
            placeholder="E-posta adresinizi giriniz"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            icon="email"
            error={!!error}
          />

          <View className="relative mt-4">
            <Input
              label="Şifre"
              placeholder="Şifrenizi giriniz"
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
              autoComplete="password"
              icon="lock"
              error={!!error}
            />
            <TouchableOpacity
              className="absolute right-3 top-10"
              onPress={() => setShowPassword(!showPassword)}
            >
              <MaterialIcons
                name={showPassword ? 'visibility-off' : 'visibility'}
                size={24}
                color="#6b7280"
              />
            </TouchableOpacity>
          </View>

          {error ? (
            <View className="mt-3 p-3 bg-red-50 rounded-lg">
              <Text className="text-red-600 text-sm">{error}</Text>
            </View>
          ) : null}

          <TouchableOpacity
            className="flex-row items-center mt-4"
            onPress={() => setRememberMe(!rememberMe)}
          >
            <MaterialIcons
              name={rememberMe ? 'check-box' : 'check-box-outline-blank'}
              size={24}
              color={rememberMe ? '#2196f3' : '#6b7280'}
            />
            <Text className="ml-2 text-gray-700">Beni hatırla</Text>
          </TouchableOpacity>

          <TouchableOpacity
            className="mt-2"
            onPress={() => router.push('/(auth)/forgot-password')}
          >
            <Text className="text-primary-600 text-right">Şifremi unuttum</Text>
          </TouchableOpacity>

          <Button
            title="Giriş Yap"
            onPress={handleLogin}
            loading={loading}
            className="mt-6"
          />

          {isBiometricAvailable && (
            <TouchableOpacity
              onPress={handleBiometricLogin}
              className="mt-4 bg-gray-100 p-4 rounded-lg items-center"
            >
              <MaterialIcons name="fingerprint" size={32} color="#2196f3" />
              <Text className="mt-2 text-gray-700">Biyometrik Giriş</Text>
            </TouchableOpacity>
          )}
        </Card>

        <View className="items-center">
          <Text className="text-gray-600">Hesabınız yok mu?</Text>
          <TouchableOpacity onPress={() => router.push('/(auth)/register')}>
            <Text className="text-primary-600 font-semibold mt-1">Kayıt Ol</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
