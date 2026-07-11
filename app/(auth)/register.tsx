import React, { useState } from 'react';
import { View, Text, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { Button, Card, Input } from '@/components/ui';
import { MaterialIcons } from '@expo/vector-icons';

export default function RegisterScreen() {
  const router = useRouter();
  
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    department: '',
    position: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.firstName) newErrors.firstName = 'Ad gerekli';
    if (!formData.lastName) newErrors.lastName = 'Soyad gerekli';
    if (!formData.email) newErrors.email = 'E-posta gerekli';
    if (!formData.phone) newErrors.phone = 'Telefon gerekli';
    if (!formData.password) newErrors.password = 'Şifre gerekli';
    if (formData.password.length < 6) newErrors.password = 'Şifre en az 6 karakter olmalı';
    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Şifreler eşleşmiyor';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleRegister = async () => {
    if (!validateForm()) return;

    setLoading(true);
    try {
      // API call to register user
      // const response = await registerAPI.register(formData);
      
      // For now, just navigate to login
      Alert.alert('Başarılı', 'Kayıt başarıyla tamamlandı. Giriş yapabilirsiniz.');
      router.replace('/(auth)/login');
    } catch (error) {
      Alert.alert('Hata', 'Kayıt sırasında bir hata oluştu');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      className="flex-1 bg-gray-50"
    >
      <ScrollView
        contentContainerClassName="flex-1 p-6"
        keyboardShouldPersistTaps="handled"
      >
        <View className="items-center mb-6">
          <Text className="text-2xl font-bold text-gray-900">Kayıt Ol</Text>
          <Text className="text-gray-600 mt-2">Yeni hesap oluşturun</Text>
        </View>

        <Card className="p-6">
          <View className="flex-row gap-3">
            <View className="flex-1">
              <Input
                label="Ad"
                placeholder="Adınız"
                value={formData.firstName}
                onChangeText={(value) => handleChange('firstName', value)}
                icon="person"
                error={!!errors.firstName}
                errorText={errors.firstName}
              />
            </View>
            <View className="flex-1">
              <Input
                label="Soyad"
                placeholder="Soyadınız"
                value={formData.lastName}
                onChangeText={(value) => handleChange('lastName', value)}
                icon="person"
                error={!!errors.lastName}
                errorText={errors.lastName}
              />
            </View>
          </View>

          <Input
            label="E-posta"
            placeholder="E-posta adresiniz"
            value={formData.email}
            onChangeText={(value) => handleChange('email', value)}
            keyboardType="email-address"
            autoCapitalize="none"
            icon="email"
            className="mt-4"
            error={!!errors.email}
            errorText={errors.email}
          />

          <Input
            label="Telefon"
            placeholder="Telefon numaranız"
            value={formData.phone}
            onChangeText={(value) => handleChange('phone', value)}
            keyboardType="phone-pad"
            icon="phone"
            className="mt-4"
            error={!!errors.phone}
            errorText={errors.phone}
          />

          <Input
            label="Departman"
            placeholder="Departmanınız"
            value={formData.department}
            onChangeText={(value) => handleChange('department', value)}
            icon="business"
            className="mt-4"
          />

          <Input
            label="Pozisyon"
            placeholder="Pozisyonunuz"
            value={formData.position}
            onChangeText={(value) => handleChange('position', value)}
            icon="work"
            className="mt-4"
          />

          <Input
            label="Şifre"
            placeholder="Şifreniz"
            value={formData.password}
            onChangeText={(value) => handleChange('password', value)}
            secureTextEntry
            icon="lock"
            className="mt-4"
            error={!!errors.password}
            errorText={errors.password}
          />

          <Input
            label="Şifre Tekrar"
            placeholder="Şifrenizi tekrar giriniz"
            value={formData.confirmPassword}
            onChangeText={(value) => handleChange('confirmPassword', value)}
            secureTextEntry
            icon="lock"
            className="mt-4"
            error={!!errors.confirmPassword}
            errorText={errors.confirmPassword}
          />

          <Button
            title="Kayıt Ol"
            onPress={handleRegister}
            loading={loading}
            className="mt-6"
          />
        </Card>

        <View className="items-center mt-6">
          <Text className="text-gray-600">Zaten hesabınız var mı?</Text>
          <TouchableOpacity onPress={() => router.replace('/(auth)/login')}>
            <Text className="text-primary-600 font-semibold mt-1">Giriş Yap</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
