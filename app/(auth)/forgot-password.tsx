import React, { useState } from 'react';
import { View, Text, ScrollView, KeyboardAvoidingView, Platform, Alert, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Button, Card, Input } from '@/components/ui';
import { MaterialIcons } from '@expo/vector-icons';
import { useTheme } from '@/components/ui/ThemeProvider';

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const { colors, spacing, borderRadius } = useTheme();
  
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
      style={styles.container}
    >
      <ScrollView
        contentContainerStyle={[{ flex: 1, justifyContent: 'center', padding: spacing.xxl }, { backgroundColor: colors.canvas }]}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <View style={[styles.iconContainer, { backgroundColor: colors.primary, borderRadius: borderRadius.round }]}>
            <MaterialIcons name="lock" size={48} color="white" />
          </View>
          <Text style={[styles.headerTitle, { color: colors.text }]}>Şifremi Unuttum</Text>
          <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>
            E-posta adresinizi giriniz, size şifre sıfırlama bağlantısı gönderelim
          </Text>
        </View>

        <Card shadow="md">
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
            style={{ marginTop: spacing.xxl }}
          />
        </Card>

        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.replace('/(auth)/login')}
          activeOpacity={0.6}
        >
          <Text style={[styles.backButtonText, { color: colors.primary }]}>Giriş Ekranına Dön</Text>
        </TouchableOpacity>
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
    marginBottom: 32,
  },
  iconContainer: {
    width: 96,
    height: 96,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  headerSubtitle: {
    marginTop: 8,
    textAlign: 'center',
  },
  backButton: {
    alignItems: 'center',
    marginTop: 24,
  },
  backButtonText: {
    fontWeight: '600',
  },
});
