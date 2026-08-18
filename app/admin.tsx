import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { Card } from '@/components/ui';
import { useTheme } from '@/components/ui/ThemeProvider';

export default function AdminScreen() {
  const router = useRouter();
  const { colors, spacing, borderRadius } = useTheme();

  const adminSections = [
    {
      id: 'users',
      title: 'Kullanıcı Yönetimi',
      description: 'Sistem kullanıcılarını yönetin',
      icon: 'people',
      color: 'info',
      route: '/admin/users',
    },
    {
      id: 'roles',
      title: 'Rol Yönetimi',
      description: 'Kullanıcı rollerini ve yetkileri yönetin',
      icon: 'admin-panel-settings',
      color: 'primary',
      route: '/admin/roles',
    },
    {
      id: 'companies',
      title: 'Şirket Yönetimi',
      description: 'Şirket bilgilerini yönetin',
      icon: 'business',
      color: 'success',
      route: '/admin/companies',
    },
    {
      id: 'departments',
      title: 'Departman Yönetimi',
      description: 'Departmanları yönetin',
      icon: 'account-tree',
      color: 'warning',
      route: '/admin/departments',
    },
    {
      id: 'branches',
      title: 'Şube Yönetimi',
      description: 'Şubeleri yönetin',
      icon: 'location-city',
      color: 'error',
      route: '/admin/branches',
    },
    {
      id: 'system',
      title: 'Sistem Ayarları',
      description: 'Genel sistem ayarlarını yönetin',
      icon: 'settings',
      color: 'textSecondary',
      route: '/admin/settings',
    },
    {
      id: 'logs',
      title: 'Sistem Logları',
      description: 'Sistem loglarını görüntüleyin',
      icon: 'description',
      color: 'textSecondary',
      route: '/admin/logs',
    },
    {
      id: 'audit',
      title: 'Denetim Logları',
      description: 'Kullanıcı işlemlerini izleyin',
      icon: 'verified-user',
      color: 'primary',
      route: '/admin/audit',
    },
  ];

  return (
    <ScrollView 
      style={[styles.container, { backgroundColor: colors.canvas }]}
      contentContainerStyle={{ paddingBottom: spacing.xxl }}
    >
      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.primary }]}>
        <Text style={styles.headerTitle}>Yönetici Paneli</Text>
        <Text style={styles.headerSubtitle}>Sistem yönetimi ve ayarları</Text>
      </View>

      {/* Quick Stats */}
      <View style={[styles.statsContainer, { paddingHorizontal: spacing.lg }]}>
        <Card shadow="lg">
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={[styles.statValue, { color: colors.info }]}>24</Text>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Aktif Kullanıcı</Text>
            </View>
            <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
            <View style={styles.statItem}>
              <Text style={[styles.statValue, { color: colors.success }]}>156</Text>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Toplam Personel</Text>
            </View>
            <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
            <View style={styles.statItem}>
              <Text style={[styles.statValue, { color: colors.warning }]}>8</Text>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Departman</Text>
            </View>
          </View>
        </Card>
      </View>

      {/* Admin Sections */}
      <View style={[styles.sectionsContainer, { paddingHorizontal: spacing.lg }]}>
        <Text style={[styles.sectionsTitle, { color: colors.text }]}>Yönetim Araçları</Text>
        
        {adminSections.map((section) => (
          <TouchableOpacity
            key={section.id}
            onPress={() => router.push(section.route)}
            activeOpacity={0.6}
            style={styles.sectionButton}
          >
            <Card shadow="sm">
              <View style={styles.sectionContent}>
                <View
                  style={[styles.sectionIcon, { backgroundColor: `${colors[section.color as keyof typeof colors]}20`, borderRadius: borderRadius.round }]}
                >
                  <MaterialIcons name={section.icon as any} size={24} color={colors[section.color as keyof typeof colors] || colors.textSecondary} />
                </View>
                <View style={styles.sectionDetails}>
                  <Text style={[styles.sectionTitle, { color: colors.text }]}>{section.title}</Text>
                  <Text style={[styles.sectionDescription, { color: colors.textSecondary }]}>{section.description}</Text>
                </View>
                <MaterialIcons name="chevron-right" size={24} color={colors.border} />
              </View>
            </Card>
          </TouchableOpacity>
        ))}
      </View>

      {/* System Info */}
      <View style={[styles.systemInfoContainer, { paddingHorizontal: spacing.lg }]}>
        <Card shadow="sm">
          <Text style={[styles.systemInfoTitle, { color: colors.text }]}>Sistem Bilgileri</Text>
          <View style={styles.infoRow}>
            <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>Sürüm</Text>
            <Text style={[styles.infoValue, { color: colors.text }]}>1.0.0</Text>
          </View>
          <View style={[styles.infoRow, styles.infoRowBorder]}>
            <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>Son Güncelleme</Text>
            <Text style={[styles.infoValue, { color: colors.text }]}>11 Temmuz 2026</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>Database</Text>
            <Text style={[styles.infoValue, { color: colors.text }]}>PostgreSQL</Text>
          </View>
        </Card>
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
  statsContainer: {
    marginTop: -16,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  statLabel: {
    fontSize: 14,
    marginTop: 4,
  },
  statDivider: {
    width: 1,
  },
  sectionsContainer: {
    marginTop: 24,
    marginBottom: 24,
  },
  sectionsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  sectionButton: {
    marginBottom: 12,
  },
  sectionContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sectionIcon: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionDetails: {
    marginLeft: 16,
    flex: 1,
  },
  sectionTitle: {
    fontWeight: 'bold',
  },
  sectionDescription: {
    fontSize: 14,
    marginTop: 4,
  },
  systemInfoContainer: {
    marginBottom: 24,
  },
  systemInfoTitle: {
    fontWeight: 'bold',
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  infoRowBorder: {
    borderBottomWidth: 1,
  },
  infoLabel: {},
  infoValue: {
    fontWeight: '600',
  },
});
