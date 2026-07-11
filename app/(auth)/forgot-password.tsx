import React, { useState } from 'react';
import { View, Text, ScrollView, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Button, Card, Input } from '@/components/ui';
import { MaterialIcons } from '@expo/vector-icons';

export default function ForgotPasswordScreen() {
  const router = useRouter();
  
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async () => {
    if (!email) {
      setError('Lütfen e-posta adresinizi giriniz');
      return;
    }

    setLoading(true);
    setError('');
    
    try {
      // API call to send password reset email
      // const response = await authAPI.forgotPassword(email);
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      setSuccess(true);
      Alert.alert(
        'Şifre Sıfırlama',
        'Şifre sıfırlama bağlantısı e-posta adresinize gönderildi',
        [{ text: 'Tamam', onPress: () => router.replace('/(auth)/login') }]
      );
    } catch (err) {
      setError('Şifre sıfırlama sırasında bir hata oluştu');
    } finally {
      setLoading(false);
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
            <MaterialIcons name="lock" size={48} color="white" />
          </View>
          <Text className="text-2xl font-bold text-gray-900">Şifremi Unuttum</Text>
          <Text className="text-gray-600 mt-2 text-center">
            E-posta adresinizi giriniz, size şifre sıfırlama bağlantısı gönderelim
          </Text>
        </View>

        <Card className="p-6">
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
            errorText={error}
          />

          <Button
            title="Şifre Sıfırlama Bağlantısı Gönder"
            onPress={handleSubmit}
            loading={loading}
            className="mt-6"
          />
        </Card>

        <TouchableOpacity
          className="items-center mt-6"
          onPress={() => router.replace('/(auth)/login')}
        >
          <Text className="text-primary-600 font-semibold">Giriş Ekranına Dön</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
