import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { View, Text, ScrollView, RefreshControl, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { MaterialIcons } from '@expo/vector-icons';
import { Card, StatCard, QuickAction } from '@/components/ui';
import { useAuth } from '@/store/authStore';
import { dashboardAPI } from '@/services/api';
import { formatCurrency, formatDate } from '@/utils/helpers';
import { useTheme } from '@/components/ui/ThemeProvider';

export default function DashboardScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { colors, spacing, borderRadius } = useTheme();
  const [refreshing, setRefreshing] = useState(false);

  const { data: stats, isLoading, refetch } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: dashboardAPI.getStats,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  const quickActions = useMemo(() => [
    {
      id: 'attendance',
      title: 'Giriş/Çıkış',
      icon: 'access-time',
      color: colors.info,
      route: '/(tabs)/attendance',
    },
    {
      id: 'leave',
      title: 'İzin Talebi',
      icon: 'event-note',
      color: colors.secondary,
      route: '/(tabs)/leave',
    },
    {
      id: 'employees',
      title: 'Personel',
      icon: 'people',
      color: colors.success,
      route: '/(tabs)/employees',
    },
    {
      id: 'reports',
      title: 'Raporlar',
      icon: 'assessment',
      color: colors.warning,
      route: '/reports/overview',
    },
  ], [colors.info, colors.secondary, colors.success, colors.warning]);

  if (isLoading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: colors.canvas }]}>
        <Text style={[styles.loadingText, { color: colors.textSecondary }]}>Yükleniyor...</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.canvas }]}
      contentContainerStyle={{ paddingBottom: spacing.xxl }}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.primary }]}>
        <View style={styles.headerContent}>
          <View>
            <Text style={styles.headerGreeting}>Hoş Geldiniz,</Text>
            <Text style={styles.headerName}>
              {user?.firstName || user?.email || 'Kullanıcı'}
            </Text>
          </View>
          <TouchableOpacity
            onPress={() => router.push('/(tabs)/profile')}
            activeOpacity={0.6}
            style={[styles.profileButton, { borderRadius: borderRadius.round }]}
          >
            <MaterialIcons name="person" size={24} color="white" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Stats Cards */}
      <View style={[styles.statsContainer, { paddingHorizontal: spacing.lg }]}>
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <StatCard
              title="Toplam Personel"
              value={stats?.employeeCount || 0}
              icon="people"
              color={colors.info}
            />
          </View>
          <View style={styles.statCard}>
            <StatCard
              title="Bugün Giriş"
              value={stats?.todayPresent || 0}
              icon="login"
              color={colors.success}
            />
          </View>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <StatCard
              title="İzinli"
              value={stats?.onLeave || 0}
              icon="event-note"
              color={colors.secondary}
            />
          </View>
          <View style={styles.statCard}>
            <StatCard
              title="Geciken"
              value={stats?.lateArrivals || 0}
              icon="schedule"
              color={colors.warning}
            />
          </View>
        </View>
      </View>

      {/* Quick Actions */}
      <View style={[styles.quickActionsContainer, { paddingHorizontal: spacing.lg }]}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Hızlı İşlemler</Text>
        <View style={styles.quickActionsRow}>
          {quickActions.map((action) => (
            <View key={action.id} style={styles.quickAction}>
              <QuickAction
                title={action.title}
                icon={action.icon}
                color={action.color}
                onPress={() => router.push(action.route)}
              />
            </View>
          ))}
        </View>
      </View>

      {/* Recent Activities */}
      <View style={[styles.sectionContainer, { paddingHorizontal: spacing.lg }]}>
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Son Hareketler</Text>
          <TouchableOpacity onPress={() => router.push('/(tabs)/attendance')} activeOpacity={0.6}>
            <Text style={[styles.seeAllText, { color: colors.primary }]}>Tümünü Gör</Text>
          </TouchableOpacity>
        </View>

        <Card shadow="md">
          <View style={styles.emptyContainer}>
            <MaterialIcons name="history" size={48} color={colors.border} />
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>Henüz hareket yok</Text>
          </View>
        </Card>
      </View>

      {/* Upcoming Events */}
      <View style={[styles.sectionContainer, { paddingHorizontal: spacing.lg }]}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Yaklaşan Olaylar</Text>
        <Card shadow="md">
          <View style={styles.emptyContainer}>
            <MaterialIcons name="event" size={48} color={colors.border} />
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>Yaklaşan olay yok</Text>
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {},
  header: {
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 48,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  headerGreeting: {
    color: 'white',
    fontSize: 18,
    opacity: 0.9,
  },
  headerName: {
    color: 'white',
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 4,
  },
  profileButton: {
    width: 48,
    height: 48,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  statsContainer: {
    marginTop: -32,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 16,
  },
  statCard: {
    flex: 1,
  },
  quickActionsContainer: {
    marginTop: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  quickActionsRow: {
    flexDirection: 'row',
    gap: 16,
    flexWrap: 'wrap',
  },
  quickAction: {
    flex: 1,
    minWidth: '45%',
  },
  sectionContainer: {
    marginTop: 24,
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  seeAllText: {
    fontWeight: '600',
  },
  activityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
  },
  activityRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  activityIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activityIconEntry: {
    backgroundColor: '#dcfce7',
  },
  activityIconExit: {
    backgroundColor: '#fee2e2',
  },
  activityIconLeave: {
    backgroundColor: '#f3e8ff',
  },
  activityIconEvent: {
    backgroundColor: '#dbeafe',
  },
  activityInfo: {
    marginLeft: 12,
    flex: 1,
  },
  activityName: {
    fontWeight: '600',
    color: '#111827',
  },
  activityDepartment: {
    fontSize: 14,
    color: '#4b5563',
  },
  activityTime: {
    alignItems: 'flex-end',
  },
  activityTimeText: {
    fontWeight: '600',
    color: '#111827',
  },
  activityTypeText: {
    fontSize: 14,
    color: '#4b5563',
  },
  emptyContainer: {
    paddingVertical: 32,
    alignItems: 'center',
  },
  emptyText: {
    color: '#6b7280',
    marginTop: 8,
  },
});
