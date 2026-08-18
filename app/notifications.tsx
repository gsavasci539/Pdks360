import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { MaterialIcons } from '@expo/vector-icons';
import { Card } from '@/components/ui';
import { api } from '@/services/api';
import { useTheme } from '@/components/ui/ThemeProvider';

export default function NotificationsScreen() {
  const queryClient = useQueryClient();
  const { colors, spacing, borderRadius } = useTheme();
  const [filter, setFilter] = useState('all');

  const { data: notifications, isLoading } = useQuery({
    queryKey: ['notifications', filter],
    queryFn: () => api.get(`/notifications?filter=${filter}`),
  });

  const markAsReadMutation = useMutation({
    mutationFn: (id: string) => api.put(`/notifications/${id}/read`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });

  const markAllAsReadMutation = useMutation({
    mutationFn: () => api.put('/api/notifications/mark-all-read'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });

  const handleMarkAsRead = (notification: any) => {
    if (!notification.IsRead) {
      markAsReadMutation.mutate(notification.ID);
    }
  };

  const handleMarkAllAsRead = () => {
    markAllAsReadMutation.mutate();
  };

  const getNotificationIcon = (type: string) => {
    if (!type) return 'notifications';
    switch (type.toLowerCase()) {
      case 'leave':
        return 'event-busy';
      case 'attendance':
        return 'schedule';
      case 'system':
        return 'settings';
      case 'alert':
        return 'warning';
      case 'success':
        return 'check-circle';
      default:
        return 'notifications';
    }
  };

  const getNotificationColor = (type: string) => {
    if (!type) return colors.textSecondary;
    switch (type.toLowerCase()) {
      case 'leave':
        return colors.primary;
      case 'attendance':
        return colors.info;
      case 'system':
        return colors.textSecondary;
      case 'alert':
        return colors.error;
      case 'success':
        return colors.success;
      default:
        return colors.warning;
    }
  };

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Az önce';
    if (diffMins < 60) return `${diffMins} dakika önce`;
    if (diffHours < 24) return `${diffHours} saat önce`;
    if (diffDays < 7) return `${diffDays} gün önce`;
    return date.toLocaleDateString('tr-TR');
  };

  return (
    <ScrollView 
      style={[styles.container, { backgroundColor: colors.canvas }]}
      contentContainerStyle={{ paddingBottom: spacing.xxl }}
    >
      <View style={[styles.header, { backgroundColor: colors.primary }]}>
        <View style={styles.headerContent}>
          <View>
            <Text style={styles.headerTitle}>Bildirimler</Text>
            <Text style={styles.headerSubtitle}>Sistem bildirimleri</Text>
          </View>
          <TouchableOpacity
            onPress={handleMarkAllAsRead}
            style={[styles.markAllButton, { borderRadius: borderRadius.lg, paddingHorizontal: spacing.md, paddingVertical: spacing.sm }]}
            activeOpacity={0.6}
          >
            <Text style={styles.markAllButtonText}>Tümünü Oku</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={[styles.contentContainer, { paddingHorizontal: spacing.lg }]}>
        <View style={styles.filterRow}>
          {['all', 'unread', 'leave', 'attendance', 'system'].map((item) => (
            <TouchableOpacity
              key={item}
              onPress={() => setFilter(item)}
              activeOpacity={0.6}
              style={[
                styles.filterButton,
                filter === item 
                  ? { backgroundColor: colors.primary } 
                  : { backgroundColor: colors.border },
                { borderRadius: borderRadius.round, paddingHorizontal: spacing.md, paddingVertical: spacing.sm }
              ]}
            >
              <Text
                style={[
                  styles.filterButtonText,
                  filter === item 
                    ? { color: '#fff' } 
                    : { color: colors.text }
                ]}
              >
                {item === 'all' ? 'Tümü' : item === 'unread' ? 'Okunmamış' : 
                 item === 'leave' ? 'İzin' : item === 'attendance' ? 'Yoklama' : 'Sistem'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={[styles.listTitle, { color: colors.text }]}>
          Bildirimler ({notifications?.length || 0})
        </Text>

        {isLoading ? (
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>Yükleniyor...</Text>
          </View>
        ) : notifications?.length > 0 ? (
          notifications.map((notification: any, index: number) => (
            <TouchableOpacity
              key={notification.ID || notification.id || index}
              onPress={() => handleMarkAsRead(notification)}
              activeOpacity={0.6}
              style={[styles.notificationCard, !(notification.IsRead || notification.is_read) && { backgroundColor: `${colors.info}20` }]}
            >
              <Card
                shadow="sm"
                style={!(notification.IsRead || notification.is_read) ? { borderLeftWidth: 4, borderLeftColor: colors.info } : undefined}
              >
                <View style={styles.notificationContent}>
                  <View
                    style={[
                      styles.notificationIcon,
                      { backgroundColor: `${getNotificationColor(notification.Type || notification.type || notification.notification_type)}20`, borderRadius: borderRadius.round }
                    ]}
                  >
                    <MaterialIcons
                      name={getNotificationIcon(notification.Type || notification.type || notification.notification_type)}
                      size={20}
                      color={getNotificationColor(notification.Type || notification.type || notification.notification_type)}
                    />
                  </View>
                  <View style={styles.notificationDetails}>
                    <View style={styles.notificationHeader}>
                      <Text style={[styles.notificationTitle, { color: colors.text }]}>
                        {notification.Title || notification.title || notification.notification_title || 'Bildirim'}
                      </Text>
                      {!(notification.IsRead || notification.is_read) && (
                        <View style={[styles.unreadIndicator, { backgroundColor: colors.info }]} />
                      )}
                    </View>
                    <Text style={[styles.notificationMessage, { color: colors.textSecondary }]}>
                      {notification.Message || notification.message || notification.notification_message || '-'}
                    </Text>
                    <View style={styles.notificationFooter}>
                      <MaterialIcons name="schedule" size={12} color={colors.border} />
                      <Text style={[styles.timestampText, { color: colors.textSecondary }]}>
                        {formatTimestamp(notification.CreatedAt || notification.created_at || notification.created_at_time || '-')}
                      </Text>
                    </View>
                  </View>
                </View>
              </Card>
            </TouchableOpacity>
          ))
        ) : (
          <View style={styles.emptyContainer}>
            <MaterialIcons name="notifications-none" size={64} color={colors.border} />
            <Text style={[styles.emptyTitle, { color: colors.textSecondary }]}>Bildirim bulunamadı</Text>
            <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>Yeni bildirimler burada görüntülenecek</Text>
          </View>
        )}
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
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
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
  markAllButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  markAllButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '500',
  },
  contentContainer: {
    marginTop: 24,
    marginBottom: 24,
  },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  filterButton: {},
  filterButtonText: {
    fontSize: 12,
    fontWeight: '500',
  },
  listTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  loadingContainer: {
    paddingVertical: 32,
    alignItems: 'center',
  },
  loadingText: {},
  notificationCard: {
    marginBottom: 12,
  },
  notificationContent: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  notificationIcon: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notificationDetails: {
    marginLeft: 12,
    flex: 1,
  },
  notificationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  notificationTitle: {
    fontWeight: '600',
    flex: 1,
  },
  unreadIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginLeft: 8,
    marginTop: 4,
  },
  notificationMessage: {
    fontSize: 14,
    marginTop: 4,
  },
  notificationFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  timestampText: {
    fontSize: 12,
    marginLeft: 4,
  },
  emptyContainer: {
    paddingVertical: 48,
    alignItems: 'center',
  },
  emptyTitle: {
    marginTop: 16,
    fontSize: 18,
  },
  emptySubtitle: {
    marginTop: 8,
  },
});
