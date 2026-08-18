import React, { useState } from 'react';
import { View, Text, ScrollView, KeyboardAvoidingView, Platform, Alert, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Button, Card, Input } from '@/components/ui';
import { MaterialIcons } from '@expo/vector-icons';
import { useTheme } from '@/components/ui/ThemeProvider';

export default function RegisterScreen() {
  const router = useRouter();
  const { colors, spacing, borderRadius } = useTheme();
  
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
      style={styles.container}
    >
      <ScrollView
        contentContainerStyle={[{ flex: 1, padding: spacing.xxl }, { backgroundColor: colors.canvas }]}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <Text style={[styles.headerTitle, { color: colors.text }]}>Kayıt Ol</Text>
          <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>Yeni hesap oluşturun</Text>
        </View>

        <Card shadow="lg">
          <View style={styles.nameRow}>
            <View style={styles.nameInput}>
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
            <View style={styles.nameInput}>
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
            style={styles.input}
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
            style={styles.input}
            error={!!errors.phone}
            errorText={errors.phone}
          />

          <Input
            label="Departman"
            placeholder="Departmanınız"
            value={formData.department}
            onChangeText={(value) => handleChange('department', value)}
            icon="business"
            style={styles.input}
          />

          <Input
            label="Pozisyon"
            placeholder="Pozisyonunuz"
            value={formData.position}
            onChangeText={(value) => handleChange('position', value)}
            icon="work"
            style={styles.input}
          />

          <Input
            label="Şifre"
            placeholder="Şifreniz"
            value={formData.password}
            onChangeText={(value) => handleChange('password', value)}
            secureTextEntry
            icon="lock"
            style={styles.input}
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
            style={styles.input}
            error={!!errors.confirmPassword}
            errorText={errors.confirmPassword}
          />

          <Button
            title="Kayıt Ol"
            onPress={handleRegister}
            loading={loading}
            style={{ marginTop: spacing.xxl }}
          />
        </Card>

        <View style={styles.footer}>
          <Text style={[styles.footerText, { color: colors.textSecondary }]}>Zaten hesabınız var mı?</Text>
          <TouchableOpacity onPress={() => router.replace('/(auth)/login')} activeOpacity={0.6}>
            <Text style={[styles.footerLink, { color: colors.primary }]}>Giriş Yap</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    alignItems: 'center',
    marginBottom: 24,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  headerSubtitle: {
    marginTop: 8,
  },
  nameRow: {
    flexDirection: 'row',
    gap: 12,
  },
  nameInput: {
    flex: 1,
  },
  input: {
    marginTop: 16,
  },
  footer: {
    alignItems: 'center',
    marginTop: 24,
  },
  footerText: {},
  footerLink: {
    fontWeight: '600',
    marginTop: 4,
  },
});
