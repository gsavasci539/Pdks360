import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { MaterialIcons } from '@expo/vector-icons';
import { Card, Button, Input } from '@/components/ui';
import { systemSettingsAPI } from '@/services/api';
import { useTheme } from '@/components/ui/ThemeProvider';

export default function SettingsScreen() {
  const queryClient = useQueryClient();
  const { colors, spacing, borderRadius } = useTheme();
  
  const [settings, setSettings] = useState({
    appName: 'PDKS',
    appVersion: '1.0.0',
    maintenanceMode: false,
    allowRegistration: true,
    sessionTimeout: '30',
    maxLoginAttempts: '5',
    defaultLanguage: 'tr',
    timezone: 'Europe/Istanbul',
  });

  const { data: currentSettings, isLoading } = useQuery({
    queryKey: ['admin-settings'],
    queryFn: systemSettingsAPI.getSettings,
  });

  React.useEffect(() => {
    if (currentSettings) {
      setSettings({
        appName: currentSettings.appName || 'PDKS',
        appVersion: currentSettings.appVersion || '1.0.0',
        maintenanceMode: currentSettings.maintenanceMode || false,
        allowRegistration: currentSettings.allowRegistration !== false,
        sessionTimeout: String(currentSettings.sessionTimeout || '30'),
        maxLoginAttempts: String(currentSettings.maxLoginAttempts || '5'),
        defaultLanguage: currentSettings.defaultLanguage || 'tr',
        timezone: currentSettings.timezone || 'Europe/Istanbul',
      });
    }
  }, [currentSettings]);

  const saveMutation = useMutation({
    mutationFn: systemSettingsAPI.updateSettings,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-settings'] });
      Alert.alert('Başarılı', 'Sistem ayarları kaydedildi');
    },
    onError: (error: any) => {
      Alert.alert('Hata', error.response?.data?.error || 'Ayarlar kaydedilemedi');
    },
  });

  const handleSave = () => {
    saveMutation.mutate({
      ...settings,
      maintenanceMode: settings.maintenanceMode,
      allowRegistration: settings.allowRegistration,
      sessionTimeout: parseInt(settings.sessionTimeout),
      maxLoginAttempts: parseInt(settings.maxLoginAttempts),
    });
  };

  return (
    <ScrollView 
      style={[styles.container, { backgroundColor: colors.canvas }]}
      contentContainerStyle={{ paddingBottom: spacing.xxl }}
    >
      <View style={[styles.header, { backgroundColor: colors.primary }]}>
        <Text style={styles.headerTitle}>Sistem Ayarları</Text>
        <Text style={styles.headerSubtitle}>Genel sistem yapılandırması</Text>
      </View>

      <View style={[styles.formContainer, { paddingHorizontal: spacing.lg }]}>
        <Card shadow="lg">
          <Text style={[styles.cardTitle, { color: colors.text }]}>Genel Ayarlar</Text>

          <Input
            label="Uygulama Adı"
            value={settings.appName}
            onChangeText={(text) => setSettings({ ...settings, appName: text })}
            icon="apps"
            style={{ marginBottom: spacing.md }}
          />

          <Input
            label="Uygulama Sürümü"
            value={settings.appVersion}
            onChangeText={(text) => setSettings({ ...settings, appVersion: text })}
            icon="info"
            style={{ marginBottom: spacing.md }}
          />

          <Input
            label="Varsayılan Dil"
            value={settings.defaultLanguage}
            onChangeText={(text) => setSettings({ ...settings, defaultLanguage: text })}
            icon="language"
            style={{ marginBottom: spacing.md }}
          />

          <Input
            label="Saat Dilimi"
            value={settings.timezone}
            onChangeText={(text) => setSettings({ ...settings, timezone: text })}
            icon="schedule"
            style={{ marginBottom: spacing.md }}
          />
        </Card>
      </View>

      <View style={[styles.securityContainer, { paddingHorizontal: spacing.lg }]}>
        <Card shadow="lg">
          <Text style={[styles.cardTitle, { color: colors.text }]}>Güvenlik Ayarları</Text>

          <Input
            label="Oturum Zaman Aşımı (dakika)"
            value={settings.sessionTimeout}
            onChangeText={(text) => setSettings({ ...settings, sessionTimeout: text })}
            icon="timer"
            keyboardType="numeric"
            style={{ marginBottom: spacing.md }}
          />

          <Input
            label="Maksimum Giriş Denemesi"
            value={settings.maxLoginAttempts}
            onChangeText={(text) => setSettings({ ...settings, maxLoginAttempts: text })}
            icon="security"
            keyboardType="numeric"
            style={{ marginBottom: spacing.md }}
          />

          <TouchableOpacity
            onPress={() => setSettings({ ...settings, maintenanceMode: !settings.maintenanceMode })}
            style={styles.checkboxRow}
            activeOpacity={0.6}
          >
            <MaterialIcons
              name={settings.maintenanceMode ? 'check-box' : 'check-box-outline-blank'}
              size={24}
              color={settings.maintenanceMode ? colors.warning : colors.textSecondary}
            />
            <Text style={[styles.checkboxText, { color: colors.text }]}>Bakım Modu</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setSettings({ ...settings, allowRegistration: !settings.allowRegistration })}
            style={styles.checkboxRow}
            activeOpacity={0.6}
          >
            <MaterialIcons
              name={settings.allowRegistration ? 'check-box' : 'check-box-outline-blank'}
              size={24}
              color={settings.allowRegistration ? colors.primary : colors.textSecondary}
            />
            <Text style={[styles.checkboxText, { color: colors.text }]}>Kayıt İzni</Text>
          </TouchableOpacity>
        </Card>
      </View>

      <View style={[styles.saveContainer, { paddingHorizontal: spacing.lg }]}>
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

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 32,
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
  formContainer: {
    marginTop: -16,
  },
  cardTitle: {
    fontWeight: 'bold',
    marginBottom: 12,
  },
  securityContainer: {
    marginTop: 24,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
  },
  checkboxText: {
    marginLeft: 8,
  },
  saveContainer: {
    marginTop: 24,
    marginBottom: 24,
  },
});
