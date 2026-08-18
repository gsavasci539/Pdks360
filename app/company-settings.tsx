import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { MaterialIcons } from '@expo/vector-icons';
import { Card, Button, Input } from '@/components/ui';
import { systemSettingsAPI } from '@/services/api';
import { useTheme } from '@/components/ui/ThemeProvider';

export default function CompanySettingsScreen() {
  const queryClient = useQueryClient();
  const { colors, spacing, borderRadius } = useTheme();
  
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
    queryFn: systemSettingsAPI.getSettings,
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
    mutationFn: systemSettingsAPI.updateSettings,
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
    <ScrollView 
      style={[styles.container, { backgroundColor: colors.canvas }]}
      contentContainerStyle={{ paddingBottom: spacing.xxl }}
    >
      <View style={[styles.header, { backgroundColor: colors.primary }]}>
        <Text style={styles.headerTitle}>Şirket Ayarları</Text>
        <Text style={styles.headerSubtitle}>Genel şirket yapılandırması</Text>
      </View>

      <View style={[styles.formContainer, { paddingHorizontal: spacing.lg }]}>
        <Card shadow="lg">
          <Text style={[styles.cardTitle, { color: colors.text }]}>Genel Ayarlar</Text>

          <Input
            label="Şirket Adı"
            value={settings.companyName}
            onChangeText={(text) => setSettings({ ...settings, companyName: text })}
            icon="business"
            style={{ marginBottom: spacing.md }}
          />

          <View style={[styles.timeRow, { marginBottom: spacing.md }]}>
            <View style={styles.timeColumn}>
              <Text style={[styles.timeLabel, { color: colors.textSecondary }]}>Çalışma Başlangıcı</Text>
              <TouchableOpacity style={[styles.timeButton, { backgroundColor: colors.border, borderRadius: borderRadius.lg, padding: spacing.md }]} activeOpacity={0.6}>
                <Text style={[styles.timeText, { color: colors.text }]}>{settings.workStart}</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.timeColumn}>
              <Text style={[styles.timeLabel, { color: colors.textSecondary }]}>Çalışma Bitişi</Text>
              <TouchableOpacity style={[styles.timeButton, { backgroundColor: colors.border, borderRadius: borderRadius.lg, padding: spacing.md }]} activeOpacity={0.6}>
                <Text style={[styles.timeText, { color: colors.text }]}>{settings.workEnd}</Text>
              </TouchableOpacity>
            </View>
          </View>

          <Input
            label="Yıllık İzin Limiti (gün)"
            value={String(settings.leaveLimit)}
            onChangeText={(text) => setSettings({ ...settings, leaveLimit: text })}
            icon="event-note"
            keyboardType="numeric"
            style={{ marginBottom: spacing.md }}
          />

          <Input
            label="Para Birimi"
            value={settings.currency}
            onChangeText={(text) => setSettings({ ...settings, currency: text })}
            icon="payments"
            style={{ marginBottom: spacing.md }}
          />

          <Input
            label="Fazla Mesai Oranı"
            value={settings.overtimeRate}
            onChangeText={(text) => setSettings({ ...settings, overtimeRate: text })}
            icon="trending-up"
            keyboardType="numeric"
            style={{ marginBottom: spacing.md }}
          />
        </Card>
      </View>

      <View style={[styles.smtpContainer, { paddingHorizontal: spacing.lg }]}>
        <Card shadow="lg">
          <Text style={[styles.cardTitle, { color: colors.text }]}>SMTP (E-posta) Ayarları</Text>

          <Input
            label="SMTP Sunucu"
            value={settings.smtpServer}
            onChangeText={(text) => setSettings({ ...settings, smtpServer: text })}
            icon="email"
            style={{ marginBottom: spacing.md }}
          />

          <Input
            label="SMTP Port"
            value={settings.smtpPort}
            onChangeText={(text) => setSettings({ ...settings, smtpPort: text })}
            icon="settings-ethernet"
            keyboardType="numeric"
            style={{ marginBottom: spacing.md }}
          />

          <Input
            label="Kullanıcı Adı"
            value={settings.smtpUsername}
            onChangeText={(text) => setSettings({ ...settings, smtpUsername: text })}
            icon="person"
            style={{ marginBottom: spacing.md }}
          />

          <Input
            label="Şifre"
            value={settings.smtpPassword}
            onChangeText={(text) => setSettings({ ...settings, smtpPassword: text })}
            icon="lock"
            secureTextEntry
            style={{ marginBottom: spacing.md }}
          />

          <TouchableOpacity
            onPress={() => setSettings({ ...settings, smtpUseTLS: !settings.smtpUseTLS })}
            style={styles.checkboxRow}
            activeOpacity={0.6}
          >
            <MaterialIcons
              name={settings.smtpUseTLS ? 'check-box' : 'check-box-outline-blank'}
              size={24}
              color={settings.smtpUseTLS ? colors.primary : colors.textSecondary}
            />
            <Text style={[styles.checkboxText, { color: colors.text }]}>{settings.smtpUseTLS ? 'TLS Kullan' : 'TLS Kullan'}</Text>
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
  timeRow: {
    flexDirection: 'row',
    gap: 12,
  },
  timeColumn: {
    flex: 1,
  },
  timeLabel: {
    fontSize: 14,
    marginBottom: 4,
  },
  timeButton: {},
  timeText: {},
  smtpContainer: {
    marginTop: 24,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkboxText: {
    marginLeft: 8,
  },
  saveContainer: {
    marginTop: 24,
    marginBottom: 24,
  },
});
