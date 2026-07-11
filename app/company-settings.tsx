import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { MaterialIcons } from '@expo/vector-icons';
import { Card, Button, Input } from '@/components/ui';
import axios from 'axios';

export default function CompanySettingsScreen() {
  const queryClient = useQueryClient();
  
  const [settings, setSettings] = useState({
    companyName: '',
    workStart: '09:00',
    workEnd: '18:00',
    leaveLimit: '14',
    currency: 'TRY',
    overtimeRate: '',
    smtpServer: '',
    smtpPort: '465',
    smtpUsername: '',
    smtpPassword: '',
    smtpUseTLS: false,
  });

  const { data: currentSettings, isLoading } = useQuery({
    queryKey: ['company-settings'],
    queryFn: () => axios.get('http://89.252.184.134:5001/company-settings').then(res => res.data),
  });

  React.useEffect(() => {
    if (currentSettings) {
      setSettings({
        companyName: currentSettings.companyName || '',
        workStart: currentSettings.workStart || '09:00',
        workEnd: currentSettings.workEnd || '18:00',
        leaveLimit: currentSettings.leaveLimit || '14',
        currency: currentSettings.currency || 'TRY',
        overtimeRate: currentSettings.overtimeRate || '',
        smtpServer: currentSettings.smtp_server || '',
        smtpPort: currentSettings.smtpPort || '465',
        smtpUsername: currentSettings.smtp_username || '',
        smtpPassword: currentSettings.smtp_password || '',
        smtpUseTLS: currentSettings.smtp_use_tls || false,
      });
    }
  }, [currentSettings]);

  const saveMutation = useMutation({
    mutationFn: (data: any) => axios.post('http://89.252.184.134:5001/company-settings', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['company-settings'] });
      Alert.alert('Başarılı', 'Şirket ayarları kaydedildi');
    },
    onError: (error: any) => {
      Alert.alert('Hata', error.response?.data?.error || 'Ayarlar kaydedilemedi');
    },
  });

  const handleSave = () => {
    saveMutation.mutate(settings);
  };

  return (
    <ScrollView className="flex-1 bg-gray-50">
      <View className="bg-primary-500 p-6 pb-8">
        <Text className="text-white text-xl font-bold">Şirket Ayarları</Text>
        <Text className="text-white/80 mt-1">Genel şirket yapılandırması</Text>
      </View>

      <View className="px-4 -mt-4">
        <Card className="p-4">
          <Text className="font-bold text-gray-900 mb-3">Genel Ayarlar</Text>
          
          <Input
            label="Şirket Adı"
            value={settings.companyName}
            onChangeText={(text) => setSettings({ ...settings, companyName: text })}
            icon="business"
            className="mb-3"
          />

          <View className="flex-row gap-3 mb-3">
            <View className="flex-1">
              <Text className="text-sm text-gray-600 mb-1">Çalışma Başlangıcı</Text>
              <TouchableOpacity className="bg-gray-100 p-3 rounded-lg">
                <Text className="text-gray-900">{settings.workStart}</Text>
              </TouchableOpacity>
            </View>
            <View className="flex-1">
              <Text className="text-sm text-gray-600 mb-1">Çalışma Bitişi</Text>
              <TouchableOpacity className="bg-gray-100 p-3 rounded-lg">
                <Text className="text-gray-900">{settings.workEnd}</Text>
              </TouchableOpacity>
            </View>
          </View>

          <Input
            label="Yıllık İzin Limiti (gün)"
            value={String(settings.leaveLimit)}
            onChangeText={(text) => setSettings({ ...settings, leaveLimit: text })}
            icon="event-note"
            keyboardType="numeric"
            className="mb-3"
          />

          <Input
            label="Para Birimi"
            value={settings.currency}
            onChangeText={(text) => setSettings({ ...settings, currency: text })}
            icon="payments"
            className="mb-3"
          />

          <Input
            label="Fazla Mesai Oranı"
            value={settings.overtimeRate}
            onChangeText={(text) => setSettings({ ...settings, overtimeRate: text })}
            icon="trending-up"
            keyboardType="numeric"
            className="mb-3"
          />
        </Card>
      </View>

      <View className="px-4 mt-6">
        <Card className="p-4">
          <Text className="font-bold text-gray-900 mb-3">SMTP (E-posta) Ayarları</Text>
          
          <Input
            label="SMTP Sunucu"
            value={settings.smtpServer}
            onChangeText={(text) => setSettings({ ...settings, smtpServer: text })}
            icon="email"
            className="mb-3"
          />

          <Input
            label="SMTP Port"
            value={settings.smtpPort}
            onChangeText={(text) => setSettings({ ...settings, smtpPort: text })}
            icon="settings-ethernet"
            keyboardType="numeric"
            className="mb-3"
          />

          <Input
            label="Kullanıcı Adı"
            value={settings.smtpUsername}
            onChangeText={(text) => setSettings({ ...settings, smtpUsername: text })}
            icon="person"
            className="mb-3"
          />

          <Input
            label="Şifre"
            value={settings.smtpPassword}
            onChangeText={(text) => setSettings({ ...settings, smtpPassword: text })}
            icon="lock"
            secureTextEntry
            className="mb-3"
          />

          <TouchableOpacity
            onPress={() => setSettings({ ...settings, smtpUseTLS: !settings.smtpUseTLS })}
            className="flex-row items-center mb-3"
          >
            <MaterialIcons
              name={settings.smtpUseTLS ? 'check-box' : 'check-box-outline-blank'}
              size={24}
              color={settings.smtpUseTLS ? '#2196f3' : '#6b7280'}
            />
            <Text className="ml-2 text-gray-700">TLS Kullan</Text>
          </TouchableOpacity>
        </Card>
      </View>

      <View className="px-4 mt-6 mb-6">
        <Button
          title="Ayarları Kaydet"
          onPress={handleSave}
          loading={saveMutation.isPending}
          icon="save"
        />
      </View>
    </ScrollView>
  );
}
