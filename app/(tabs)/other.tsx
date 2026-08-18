import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { Card } from '@/components/ui';
import { useTheme } from '@/components/ui/ThemeProvider';

const otherPages = [
  {
    id: 'admin',
    title: 'Yönetim Paneli',
    icon: 'admin-panel-settings',
    color: 'info',
    route: '/admin',
  },
  {
    id: 'audit-logs',
    title: 'Denetim Kayıtları',
    icon: 'history',
    color: 'warning',
    route: '/audit-logs',
  },
  {
    id: 'company-settings',
    title: 'Şirket Ayarları',
    icon: 'business',
    color: 'success',
    route: '/company-settings',
  },
  {
    id: 'device-management',
    title: 'Cihaz Yönetimi',
    icon: 'devices',
    color: 'primary',
    route: '/device-management',
  },
  {
    id: 'departments',
    title: 'Departmanlar',
    icon: 'account-tree',
    color: 'secondary',
    route: '/departments',
  },
  {
    id: 'shifts',
    title: 'Vardiya Planlama',
    icon: 'schedule',
    color: 'info',
    route: '/shifts',
  },
  {
    id: 'overtime',
    title: 'Mesai',
    icon: 'access-time',
    color: 'error',
    route: '/overtime',
  },
  {
    id: 'official-holidays',
    title: 'Resmi Tatiller',
    icon: 'event',
    color: 'textSecondary',
    route: '/official-holidays',
  },
  {
    id: 'salary',
    title: 'Maaş',
    icon: 'payments',
    color: 'textSecondary',
    route: '/salary',
  },
  {
    id: 'payment',
    title: 'Ödemeler',
    icon: 'account-balance-wallet',
    color: 'primary',
    route: '/payment',
  },
  {
    id: 'training',
    title: 'Eğitim',
    icon: 'school',
    color: 'success',
    route: '/training',
  },
  {
    id: 'tasks',
    title: 'Görevler',
    icon: 'assignment',
    color: 'success',
    route: '/tasks',
  },
  {
    id: 'timesheet',
    title: 'Zaman Çizelgesi',
    icon: 'timeline',
    color: 'warning',
    route: '/timesheet',
  },
  {
    id: 'projects',
    title: 'Projeler',
    icon: 'work',
    color: 'warning',
    route: '/projects',
  },
  {
    id: 'performance',
    title: 'Performans',
    icon: 'trending-up',
    color: 'warning',
    route: '/performance',
  },
  {
    id: 'reports',
    title: 'Raporlar',
    icon: 'assessment',
    color: 'warning',
    route: '/reports/overview',
  },
  {
    id: 'notifications',
    title: 'Bildirimler',
    icon: 'notifications',
    color: 'error',
    route: '/notifications',
  },
  {
    id: 'cafeteria',
    title: 'Yemekhane',
    icon: 'restaurant',
    color: 'secondary',
    route: '/cafeteria',
  },
  {
    id: 'meal-menu',
    title: 'Yemek Menüsü',
    icon: 'restaurant-menu',
    color: 'primary',
    route: '/meal-menu',
  },
  {
    id: 'facility-management',
    title: 'Tesis Yönetimi',
    icon: 'domain',
    color: 'primary',
    route: '/facility-management',
  },
  {
    id: 'facility access-control',
    title: 'Erişim Kontrolü',
    icon: 'security',
    color: 'primary',
    route: '/facility-access-control',
  },
  {
    id: 'meeting-rooms',
    title: 'Toplantı Odaları',
    icon: 'meeting-room',
    color: 'info',
    route: '/meeting-rooms',
  },
  {
    id: 'facility-usage-reports',
    title: 'Tesis Raporları',
    icon: 'bar-chart',
    color: 'success',
    route: '/facility-usage-reports',
  },
  {
    id: 'health-safety',
    title: 'Sağlık ve Güvenlik',
    icon: 'health-and-safety',
    color: 'success',
    route: '/health-safety',
  },
  {
    id: 'leave-approval',
    title: 'İzin Onayı',
    icon: 'approval',
    color: 'error',
    route: '/leave-approval',
  },
  {
    id: 'rfid-cards',
    title: 'RFID Kartlar',
    icon: 'credit-card',
    color: 'textSecondary',
    route: '/rfid-cards',
  },
  {
    id: 'integrations',
    title: 'Entegrasyonlar',
    icon: 'integration-instructions',
    color: 'textSecondary',
    route: '/integrations',
  },
  {
    id: 'kiosk',
    title: 'Kiosk',
    icon: 'touch-app',
    color: 'primary',
    route: '/kiosk',
  },
  {
    id: 'visitors',
    title: 'Ziyaretçiler',
    icon: 'people-outline',
    color: 'secondary',
    route: '/visitors',
  },
  {
    id: 'entry-exit',
    title: 'Giriş/Çıkış',
    icon: 'door-open',
    color: 'warning',
    route: '/entry-exit',
  },
];

export default function OtherScreen() {
  const router = useRouter();
  const { colors, spacing, borderRadius } = useTheme();

  return (
    <ScrollView 
      style={[styles.container, { backgroundColor: colors.canvas }]}
      contentContainerStyle={{ paddingBottom: spacing.xxl }}
    >
      <View style={[styles.header, { backgroundColor: colors.primary }]}>
        <Text style={styles.headerTitle}>Diğer</Text>
        <Text style={styles.headerSubtitle}>Tüm sayfalar ve özellikler</Text>
      </View>

      <View style={{ padding: spacing.lg }}>
        {otherPages.map((page) => (
          <TouchableOpacity
            key={page.id}
            onPress={() => router.push(page.route)}
            activeOpacity={0.6}
            style={styles.pageCard}
          >
            <Card shadow="sm">
              <View style={styles.pageContent}>
                <View style={[styles.iconContainer, { backgroundColor: `${colors[page.color as keyof typeof colors]}20`, borderRadius: borderRadius.round }]}>
                  <MaterialIcons name={page.icon as any} size={24} color={colors[page.color as keyof typeof colors] || colors.textSecondary} />
                </View>
                <View style={styles.pageInfo}>
                  <Text style={[styles.pageTitle, { color: colors.text }]}>{page.title}</Text>
                </View>
                <MaterialIcons name="chevron-right" size={24} color={colors.border} />
              </View>
            </Card>
          </TouchableOpacity>
        ))}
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
    fontSize: 24,
    fontWeight: 'bold',
  },
  headerSubtitle: {
    color: 'rgba(255, 255, 255, 0.8)',
    marginTop: 4,
  },
  pageCard: {
    marginBottom: 12,
  },
  pageContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconContainer: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pageInfo: {
    flex: 1,
    marginLeft: 16,
  },
  pageTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
});
