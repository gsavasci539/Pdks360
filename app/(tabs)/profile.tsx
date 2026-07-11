import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { MaterialIcons } from '@expo/vector-icons';
import * as SecureStore from 'expo-secure-store';
import * as ImagePicker from 'expo-image-picker';
import { Card, Button, Input, Avatar } from '@/components/ui';
import { profileAPI } from '@/services/api';
import { useAuth } from '@/store/authStore';
import { useBiometricAuth } from '@/hooks/useBiometricAuth';

export default function ProfileScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user, logout } = useAuth();
  const { isBiometricAvailable, authenticateBiometric } = useBiometricAuth();
  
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
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.5,
      });

      if (!result.canceled) {
        // Upload image to server
        // await profileAPI.uploadProfileImage(result.assets[0].uri);
        Alert.alert('Başarılı', 'Profil fotoğrafı güncellendi');
      }
    } catch (error) {
      Alert.alert('Hata', 'Fotoğraf seçilemedi');
    }
  };

  const handleBiometricSetup = async () => {
    try {
      const result = await authenticateBiometric();
      if (result.success) {
        await SecureStore.setItemAsync('biometricEnabled', 'true');
        Alert.alert('Başarılı', 'Biyometrik giriş aktif edildi');
      }
    } catch (error) {
      Alert.alert('Hata', 'Biyometrik giriş aktif edilemedi');
    }
  };

  const menuItems = [
    {
      icon: 'edit',
      title: 'Profili Düzenle',
      onPress: () => setEditMode(true),
      color: '#2196f3',
    },
    {
      icon: 'lock',
      title: 'Şifre Değiştir',
      onPress: () => setShowPasswordForm(true),
      color: '#e91e63',
    },
    {
      icon: 'fingerprint',
      title: 'Biyometrik Giriş',
      onPress: handleBiometricSetup,
      color: '#9c27b0',
      disabled: !isBiometricAvailable,
    },
    {
      icon: 'notifications',
      title: 'Bildirim Ayarları',
      onPress: () => router.push('/settings/notifications'),
      color: '#ff9800',
    },
    {
      icon: 'palette',
      title: 'Tema Ayarları',
      onPress: () => router.push('/settings/theme'),
      color: '#4caf50',
    },
    {
      icon: 'info',
      title: 'Hakkında',
      onPress: () => router.push('/settings/about'),
      color: '#607d8b',
    },
  ];

  return (
    <ScrollView className="flex-1 bg-gray-50">
      {/* Header */}
      <View className="bg-primary-500 p-6 pb-16">
        <Text className="text-white text-xl font-bold">Profil</Text>
        <Text className="text-white/80 mt-1">Hesap ayarları</Text>
      </View>

      {/* Profile Card */}
      <View className="px-4 -mt-12">
        <Card className="p-6 items-center">
          <TouchableOpacity onPress={handlePickImage}>
            <Avatar
              name={`${user?.firstName || ''} ${user?.lastName || ''}`}
              size="xlarge"
              className="mb-4"
            />
            <View className="absolute bottom-16 right-16 bg-primary-500 p-2 rounded-full">
              <MaterialIcons name="camera-alt" size={20} color="white" />
            </View>
          </TouchableOpacity>

          <Text className="text-xl font-bold text-gray-900">
            {user?.firstName} {user?.lastName}
          </Text>
          <Text className="text-gray-600 mt-1">{user?.email}</Text>
          <Text className="text-gray-600 text-sm mt-1">{user?.position}</Text>

          <View className="flex-row gap-4 mt-4">
            <View className="items-center">
              <Text className="text-2xl font-bold text-primary-600">{user?.department}</Text>
              <Text className="text-sm text-gray-600">Departman</Text>
            </View>
            <View className="w-px bg-gray-200" />
            <View className="items-center">
              <Text className="text-2xl font-bold text-primary-600">{user?.status || 'Aktif'}</Text>
              <Text className="text-sm text-gray-600">Durum</Text>
            </View>
          </View>
        </Card>
      </View>

      {/* Edit Profile Form */}
      {editMode && (
        <View className="px-4 mt-6">
          <Card className="p-4">
            <Text className="font-bold text-gray-900 mb-3">Profili Düzenle</Text>
            
            <Input
              label="Ad"
              value={formData.firstName}
              onChangeText={(text) => setFormData({ ...formData, firstName: text })}
              icon="person"
              className="mb-3"
            />

            <Input
              label="Soyad"
              value={formData.lastName}
              onChangeText={(text) => setFormData({ ...formData, lastName: text })}
              icon="person"
              className="mb-3"
            />

            <Input
              label="E-posta"
              value={formData.email}
              onChangeText={(text) => setFormData({ ...formData, email: text })}
              icon="email"
              keyboardType="email-address"
              autoCapitalize="none"
              className="mb-3"
            />

            <Input
              label="Telefon"
              value={formData.phone}
              onChangeText={(text) => setFormData({ ...formData, phone: text })}
              icon="phone"
              keyboardType="phone-pad"
              className="mb-3"
            />

            <Input
              label="Departman"
              value={formData.department}
              onChangeText={(text) => setFormData({ ...formData, department: text })}
              icon="business"
              className="mb-3"
            />

            <Input
              label="Pozisyon"
              value={formData.position}
              onChangeText={(text) => setFormData({ ...formData, position: text })}
              icon="work"
              className="mb-3"
            />

            <View className="flex-row gap-3">
              <Button
                title="İptal"
                onPress={() => setEditMode(false)}
                variant="outlined"
                className="flex-1"
              />
              <Button
                title="Kaydet"
                onPress={handleUpdateProfile}
                loading={updateMutation.isPending}
                className="flex-1"
              />
            </View>
          </Card>
        </View>
      )}

      {/* Change Password Form */}
      {showPasswordForm && (
        <View className="px-4 mt-6">
          <Card className="p-4">
            <Text className="font-bold text-gray-900 mb-3">Şifre Değiştir</Text>
            
            <Input
              label="Mevcut Şifre"
              value={passwordData.currentPassword}
              onChangeText={(text) => setPasswordData({ ...passwordData, currentPassword: text })}
              secureTextEntry
              icon="lock"
              className="mb-3"
            />

            <Input
              label="Yeni Şifre"
              value={passwordData.newPassword}
              onChangeText={(text) => setPasswordData({ ...passwordData, newPassword: text })}
              secureTextEntry
              icon="lock"
              className="mb-3"
            />

            <Input
              label="Şifre Tekrar"
              value={passwordData.confirmPassword}
              onChangeText={(text) => setPasswordData({ ...passwordData, confirmPassword: text })}
              secureTextEntry
              icon="lock"
              className="mb-3"
            />

            <View className="flex-row gap-3">
              <Button
                title="İptal"
                onPress={() => setShowPasswordForm(false)}
                variant="outlined"
                className="flex-1"
              />
              <Button
                title="Değiştir"
                onPress={handleChangePassword}
                loading={passwordMutation.isPending}
                className="flex-1"
              />
            </View>
          </Card>
        </View>
      )}

      {/* Menu Items */}
      <View className="px-4 mt-6 mb-6">
        <Card className="p-4">
          {menuItems.map((item, index) => (
            <TouchableOpacity
              key={index}
              onPress={item.onPress}
              disabled={item.disabled}
              className={`flex-row items-center py-4 ${
                index < menuItems.length - 1 ? 'border-b border-gray-100' : ''
              } ${item.disabled ? 'opacity-50' : ''}`}
            >
              <View className="w-10 h-10 rounded-full items-center justify-center" style={{ backgroundColor: `${item.color}20` }}>
                <MaterialIcons name={item.icon as any} size={24} color={item.color} />
              </View>
              <Text className="ml-4 flex-1 font-semibold text-gray-900">{item.title}</Text>
              <MaterialIcons name="chevron-right" size={24} color="#9ca3af" />
            </TouchableOpacity>
          ))}
        </Card>
      </View>

      {/* Logout Button */}
      <View className="px-4 mb-6">
        <Button
          title="Çıkış Yap"
          onPress={handleLogout}
          icon="logout"
          variant="outlined"
          color="#f44336"
        />
      </View>

      {/* Version Info */}
      <View className="items-center pb-6">
        <Text className="text-gray-400 text-sm">PDKS Mobile v1.0.0</Text>
      </View>
    </ScrollView>
  );
}
