import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { MaterialIcons } from '@expo/vector-icons';
import { Card, Button, Input, Avatar } from '@/components/ui';
import { profileAPI } from '@/services/api';
import { useAuth } from '@/store/authStore';
import { useTheme } from '@/components/ui/ThemeProvider';

export default function ProfileScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user, logout } = useAuth();
  const { colors, spacing, borderRadius } = useTheme();
  
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    email: user?.email || '',
    phone: user?.phone || '',
    department: user?.department || '',
    position: user?.position || '',
  });
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const updateMutation = useMutation({
    mutationFn: profileAPI.updateProfile,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profile'] });
      setEditMode(false);
      Alert.alert('Başarılı', 'Profil başarıyla güncellendi');
    },
    onError: (error: any) => {
      Alert.alert('Hata', error.message || 'Profil güncellenemedi');
    },
  });

  const passwordMutation = useMutation({
    mutationFn: profileAPI.changePassword,
    onSuccess: () => {
      setShowPasswordForm(false);
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
      Alert.alert('Başarılı', 'Şifre başarıyla değiştirildi');
    },
    onError: (error: any) => {
      Alert.alert('Hata', error.message || 'Şifre değiştirilemedi');
    },
  });

  const handleUpdateProfile = () => {
    updateMutation.mutate(formData);
  };

  const handleChangePassword = () => {
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      Alert.alert('Hata', 'Şifreler eşleşmiyor');
      return;
    }
    if (passwordData.newPassword.length < 6) {
      Alert.alert('Hata', 'Şifre en az 6 karakter olmalı');
      return;
    }
    passwordMutation.mutate({
      currentPassword: passwordData.currentPassword,
      newPassword: passwordData.newPassword,
    });
  };

  const handleLogout = () => {
    Alert.alert(
      'Çıkış Yap',
      'Çıkış yapmak istediğinize emin misiniz?',
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: 'Çıkış Yap',
          style: 'destructive',
          onPress: () => {
            logout();
            router.replace('/(auth)/login');
          },
        },
      ]
    );
  };

  const handlePickImage = async () => {
    Alert.alert('Bilgi', 'Profil fotoğrafı özelliği şu an kullanılamıyor');
  };

  const handleBiometricSetup = async () => {
    Alert.alert('Bilgi', 'Biyometrik giriş özelliği şu an kullanılamıyor');
  };

  const menuItems = [
    {
      icon: 'edit',
      title: 'Profili Düzenle',
      onPress: () => setEditMode(true),
      color: colors.info,
    },
    {
      icon: 'lock',
      title: 'Şifre Değiştir',
      onPress: () => setShowPasswordForm(true),
      color: colors.secondary,
    },
    {
      icon: 'notifications',
      title: 'Bildirim Ayarları',
      onPress: () => router.push('/settings/notifications'),
      color: colors.warning,
    },
    {
      icon: 'palette',
      title: 'Tema Ayarları',
      onPress: () => router.push('/settings/theme'),
      color: colors.success,
    },
    {
      icon: 'info',
      title: 'Hakkında',
      onPress: () => router.push('/settings/about'),
      color: colors.textSecondary,
    },
  ];

  return (
    <ScrollView 
      style={[styles.container, { backgroundColor: colors.canvas }]}
      contentContainerStyle={{ paddingBottom: spacing.xxl }}
    >
      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.primary }]}>
        <Text style={styles.headerTitle}>Profil</Text>
        <Text style={styles.headerSubtitle}>Hesap ayarları</Text>
      </View>

      {/* Profile Card */}
      <View style={[styles.profileCardContainer, { paddingHorizontal: spacing.lg }]}>
        <Card shadow="lg">
          <TouchableOpacity onPress={handlePickImage} activeOpacity={0.6}>
            <View style={styles.avatar}>
              <Avatar
                name={`${user?.firstName || ''} ${user?.lastName || ''}`.trim() || 'User'}
                size="xlarge"
              />
            </View>
            <View style={[styles.cameraButton, { backgroundColor: colors.primary, borderRadius: borderRadius.round }]}>
              <MaterialIcons name="camera-alt" size={20} color="white" />
            </View>
          </TouchableOpacity>

          <Text style={[styles.userName, { color: colors.text }]}>
            {user?.firstName} {user?.lastName}
          </Text>
          <Text style={[styles.userEmail, { color: colors.textSecondary }]}>{user?.email}</Text>
          <Text style={[styles.userPosition, { color: colors.textSecondary }]}>{user?.position}</Text>

          <View style={[styles.statsRow, { marginTop: spacing.lg }]}>
            <View style={styles.statItem}>
              <Text style={[styles.statValue, { color: colors.primary }]}>{user?.department}</Text>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Departman</Text>
            </View>
            <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
            <View style={styles.statItem}>
              <Text style={[styles.statValue, { color: colors.primary }]}>{user?.status || 'Aktif'}</Text>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Durum</Text>
            </View>
          </View>
        </Card>
      </View>

      {/* Edit Profile Form */}
      {editMode && (
        <View style={[styles.formContainer, { paddingHorizontal: spacing.lg }]}>
          <Card shadow="md">
            <Text style={[styles.cardTitle, { color: colors.text }]}>Profili Düzenle</Text>

            <Input
              label="Ad"
              value={formData.firstName}
              onChangeText={(text) => setFormData({ ...formData, firstName: text })}
              icon="person"
              style={{ marginBottom: spacing.md }}
            />

            <Input
              label="Soyad"
              value={formData.lastName}
              onChangeText={(text) => setFormData({ ...formData, lastName: text })}
              icon="person"
              style={{ marginBottom: spacing.md }}
            />

            <Input
              label="E-posta"
              value={formData.email}
              onChangeText={(text) => setFormData({ ...formData, email: text })}
              icon="email"
              keyboardType="email-address"
              autoCapitalize="none"
              style={{ marginBottom: spacing.md }}
            />

            <Input
              label="Telefon"
              value={formData.phone}
              onChangeText={(text) => setFormData({ ...formData, phone: text })}
              icon="phone"
              keyboardType="phone-pad"
              style={{ marginBottom: spacing.md }}
            />

            <Input
              label="Departman"
              value={formData.department}
              onChangeText={(text) => setFormData({ ...formData, department: text })}
              icon="business"
              style={{ marginBottom: spacing.md }}
            />

            <Input
              label="Pozisyon"
              value={formData.position}
              onChangeText={(text) => setFormData({ ...formData, position: text })}
              icon="work"
              style={{ marginBottom: spacing.md }}
            />

            <View style={styles.buttonRow}>
              <Button
                title="İptal"
                onPress={() => setEditMode(false)}
                variant="outlined"
                style={styles.button}
              />
              <Button
                title="Kaydet"
                onPress={handleUpdateProfile}
                loading={updateMutation.isPending}
                style={styles.button}
              />
            </View>
          </Card>
        </View>
      )}

      {/* Change Password Form */}
      {showPasswordForm && (
        <View style={[styles.formContainer, { paddingHorizontal: spacing.lg }]}>
          <Card shadow="md">
            <Text style={[styles.cardTitle, { color: colors.text }]}>Şifre Değiştir</Text>

            <Input
              label="Mevcut Şifre"
              value={passwordData.currentPassword}
              onChangeText={(text) => setPasswordData({ ...passwordData, currentPassword: text })}
              secureTextEntry
              icon="lock"
              style={{ marginBottom: spacing.md }}
            />

            <Input
              label="Yeni Şifre"
              value={passwordData.newPassword}
              onChangeText={(text) => setPasswordData({ ...passwordData, newPassword: text })}
              secureTextEntry
              icon="lock"
              style={{ marginBottom: spacing.md }}
            />

            <Input
              label="Şifre Tekrar"
              value={passwordData.confirmPassword}
              onChangeText={(text) => setPasswordData({ ...passwordData, confirmPassword: text })}
              secureTextEntry
              icon="lock"
              style={{ marginBottom: spacing.md }}
            />

            <View style={styles.buttonRow}>
              <Button
                title="İptal"
                onPress={() => setShowPasswordForm(false)}
                variant="outlined"
                style={styles.button}
              />
              <Button
                title="Değiştir"
                onPress={handleChangePassword}
                loading={passwordMutation.isPending}
                style={styles.button}
              />
            </View>
          </Card>
        </View>
      )}

      {/* Menu Items */}
      <View style={[styles.menuContainer, { paddingHorizontal: spacing.lg }]}>
        <Card shadow="sm">
          {menuItems.map((item, index) => (
            <TouchableOpacity
              key={index}
              onPress={item.onPress}
              activeOpacity={0.6}
              style={[
                styles.menuItem,
                index < menuItems.length - 1 && styles.menuItemBorder
              ]}
            >
              <View style={[styles.menuIcon, { backgroundColor: `${item.color}20`, borderRadius: borderRadius.round }]}>
                <MaterialIcons name={item.icon as any} size={24} color={item.color} />
              </View>
              <Text style={[styles.menuItemText, { color: colors.text }]}>{item.title}</Text>
              <MaterialIcons name="chevron-right" size={24} color={colors.border} />
            </TouchableOpacity>
          ))}
        </Card>
      </View>

      {/* Logout Button */}
      <View style={[styles.logoutContainer, { paddingHorizontal: spacing.lg }]}>
        <Button
          title="Çıkış Yap"
          onPress={handleLogout}
          icon="logout"
          variant="outlined"
          color={colors.error}
        />
      </View>

      {/* Version Info */}
      <View style={styles.versionContainer}>
        <Text style={[styles.versionText, { color: colors.textSecondary }]}>PDKS Mobile v1.0.0</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 64,
  },
  headerTitle: {
    color: 'white',
    fontSize: 20,
    fontWeight: 'bold',
  },
  headerSubtitle: {
    color: 'rgba(255, 255, 255, 0.8)',
    marginTop: 4,
  },
  profileCardContainer: {
    marginTop: -48,
  },
  avatar: {
    marginBottom: 16,
  },
  cameraButton: {
    position: 'absolute',
    bottom: 64,
    right: 64,
    padding: 8,
  },
  userName: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  userEmail: {
    marginTop: 4,
  },
  userPosition: {
    fontSize: 14,
    marginTop: 4,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 16,
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  statLabel: {
    fontSize: 14,
  },
  statDivider: {
    width: 1,
  },
  formContainer: {
    marginTop: 24,
  },
  cardTitle: {
    fontWeight: 'bold',
    marginBottom: 12,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
  },
  button: {
    flex: 1,
  },
  menuContainer: {
    marginTop: 24,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
  },
  menuItemBorder: {
    borderBottomWidth: 1,
  },
  menuItemDisabled: {
    opacity: 0.5,
  },
  menuIcon: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuItemText: {
    marginLeft: 16,
    flex: 1,
    fontWeight: '600',
  },
  logoutContainer: {
    marginBottom: 24,
  },
  versionContainer: {
    alignItems: 'center',
    paddingBottom: 24,
  },
  versionText: {
    fontSize: 14,
  },
});
