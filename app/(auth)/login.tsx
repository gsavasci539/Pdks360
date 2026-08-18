import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, KeyboardAvoidingView, Platform, Alert, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '@/store/authStore';
import { useBiometricAuth } from '@/hooks/useBiometricAuth';
import { Button, Card, Input } from '@/components/ui';
import { MaterialIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '@/components/ui/ThemeProvider';

export default function LoginScreen() {
  const router = useRouter();
  const { login, isLoading } = useAuth();
  const { isBiometricAvailable, authenticateBiometric } = useBiometricAuth();
  const { colors, spacing, borderRadius } = useTheme();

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
          await AsyncStorage.setItem('rememberedEmail', email);
        } else {
          await AsyncStorage.removeItem('rememberedEmail');
        }
        router.replace('/(tabs)');
      } else {
        setError(result.message || 'Giriş başarısız');
      }
    } catch (err) {
      setError('Giriş sırasında bir hata oluştu');
    }
  };

  const handleBiometricLogin = async () => {
    try {
      const rememberedEmail = await AsyncStorage.getItem('rememberedEmail');
      if (!rememberedEmail) {
        Alert.alert('Biyometrik Giriş', 'Önce biyometrik giriş için kayıt olmalısınız');
        return;
      }

      const biometricResult = await authenticateBiometric();
      if (biometricResult.success) {
        setEmail(rememberedEmail);
        Alert.alert('Biyometrik Doğrulama', 'Lütfen şifrenizi giriniz');
      }
    } catch (err) {
      // Silent fail - biometric auth error
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
      testID="login-screen"
    >
      <LinearGradient
        colors={[colors.primary, colors.primaryDark, colors.secondary]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.gradient}
      >
        <ScrollView
          contentContainerStyle={[styles.scrollContent, { paddingHorizontal: spacing.xxl, paddingVertical: spacing.xxxl }]}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.header}>
            <View style={[styles.iconContainer, { borderRadius: borderRadius.round }]}>
              <MaterialIcons name="business" size={64} color="white" />
            </View>
            <Text style={styles.title}>PDKS</Text>
            <Text style={styles.subtitle}>Personel Devam Kontrol Sistemi</Text>
          </View>

          <View style={[styles.card, { borderRadius: borderRadius.xxxl, padding: spacing.xxxl }]}>
            <View style={styles.inputContainer}>
              <View style={[styles.inputWrapper, { borderRadius: borderRadius.lg, height: 56, paddingHorizontal: spacing.lg }]}>
                <MaterialIcons name="email" size={20} color={colors.primary} style={styles.inputIcon} />
                <TextInput
                  style={[styles.input, { color: colors.text }]}
                  placeholder="E-posta adresi"
                  placeholderTextColor={colors.textSecondary}
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoComplete="email"
                  testID="email-input"
                />
              </View>

              <View style={[styles.inputWrapper, { borderRadius: borderRadius.lg, height: 56, paddingHorizontal: spacing.lg }]}>
                <MaterialIcons name="lock" size={20} color={colors.primary} style={styles.inputIcon} />
                <TextInput
                  style={[styles.input, { color: colors.text }]}
                  placeholder="Şifre"
                  placeholderTextColor={colors.textSecondary}
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                  autoComplete="password"
                  testID="password-input"
                />
                <TouchableOpacity
                  style={styles.eyeIcon}
                  onPress={() => setShowPassword(!showPassword)}
                  activeOpacity={0.6}
                >
                  <MaterialIcons
                    name={showPassword ? 'visibility-off' : 'visibility'}
                    size={20}
                    color={colors.textSecondary}
                  />
                </TouchableOpacity>
              </View>

              {error ? (
                <View style={[styles.errorContainer, { backgroundColor: '#fef2f2', borderRadius: borderRadius.md, padding: spacing.md }]}>
                  <MaterialIcons name="error-outline" size={16} color={colors.error} />
                  <Text style={[styles.errorText, { color: colors.error }]}>{error}</Text>
                </View>
              ) : null}

              <View style={styles.optionsRow}>
                <TouchableOpacity
                  style={styles.checkboxRow}
                  onPress={() => setRememberMe(!rememberMe)}
                  activeOpacity={0.6}
                  testID="remember-me-checkbox"
                >
                  <MaterialIcons
                    name={rememberMe ? 'check-box' : 'check-box-outline-blank'}
                    size={22}
                    color={rememberMe ? colors.primary : colors.textSecondary}
                  />
                  <Text style={[styles.checkboxText, { color: colors.textSecondary }]}>Beni hatırla</Text>
                </TouchableOpacity>

                <TouchableOpacity onPress={() => router.push('/(auth)/forgot-password')} activeOpacity={0.6} testID="forgot-password-link">
                  <Text style={[styles.forgotPassword, { color: colors.primary }]}>Şifremi unuttum</Text>
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                style={[styles.loginButton, isLoading && styles.loginButtonDisabled, { borderRadius: borderRadius.lg, height: 56, marginTop: spacing.xxl }]}
                onPress={handleLogin}
                disabled={isLoading}
                activeOpacity={0.6}
                testID="login-button"
              >
                <LinearGradient
                  colors={[colors.primary, colors.primaryDark]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.loginButtonGradient}
                >
                  {isLoading ? (
                    <Text style={styles.loginButtonText}>Giriş yapılıyor...</Text>
                  ) : (
                    <Text style={styles.loginButtonText}>Giriş Yap</Text>
                  )}
                </LinearGradient>
              </TouchableOpacity>

              {isBiometricAvailable && (
                <TouchableOpacity
                  onPress={handleBiometricLogin}
                  style={[styles.biometricButton, { backgroundColor: colors.canvas, borderRadius: borderRadius.lg, padding: spacing.lg, marginTop: spacing.lg }]}
                  activeOpacity={0.6}
                >
                  <MaterialIcons name="fingerprint" size={28} color={colors.primary} />
                  <Text style={[styles.biometricText, { color: colors.text }]}>Biyometrik Giriş</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>

          <View style={styles.footer}>
            <Text style={styles.footerText}>Hesabınız yok mu?</Text>
            <TouchableOpacity onPress={() => router.push('/(auth)/register')} activeOpacity={0.6} testID="register-link">
              <Text style={styles.registerText}>Kayıt Ol</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </LinearGradient>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradient: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
  },
  iconContainer: {
    width: 100,
    height: 100,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  title: {
    fontSize: 36,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 8,
    letterSpacing: 2,
  },
  subtitle: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.9)',
    textAlign: 'center',
  },
  card: {
    backgroundColor: 'white',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  inputContainer: {
    gap: 16,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f9fafb',
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  inputIcon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    fontSize: 16,
  },
  eyeIcon: {
    padding: 4,
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  errorText: {
    fontSize: 14,
    flex: 1,
  },
  optionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  checkboxText: {
    fontSize: 14,
  },
  forgotPassword: {
    fontSize: 14,
    fontWeight: '600',
  },
  loginButton: {
    overflow: 'hidden',
  },
  loginButtonDisabled: {
    opacity: 0.7,
  },
  loginButtonGradient: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loginButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  biometricButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  biometricText: {
    fontSize: 16,
    fontWeight: '600',
  },
  footer: {
    alignItems: 'center',
    marginTop: 32,
  },
  footerText: {
    color: 'rgba(255, 255, 255, 0.9)',
    fontSize: 14,
  },
  registerText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 4,
  },
});
