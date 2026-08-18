import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { MaterialIcons } from '@expo/vector-icons';
import { Card } from '@/components/ui';
import { auditLogsAPI } from '@/services/api';
import { useTheme } from '@/components/ui/ThemeProvider';

export default function AuditLogsScreen() {
  const [filter, setFilter] = useState('all');
  const { colors, spacing, borderRadius } = useTheme();

  const { data: logs, isLoading } = useQuery({
    queryKey: ['audit-logs', filter],
    queryFn: () => auditLogsAPI.getAll(filter),
  });

  const getLogIcon = (action: string) => {
    if (!action) return 'info';
    switch (action.toLowerCase()) {
      case 'create':
        return 'add-circle';
      case 'update':
        return 'edit';
      case 'delete':
        return 'delete';
      case 'login':
        return 'login';
      case 'logout':
        return 'logout';
      default:
        return 'info';
    }
  };

  const getLogColor = (action: string) => {
    if (!action) return colors.textSecondary;
    switch (action.toLowerCase()) {
      case 'create':
        return colors.success;
      case 'update':
        return colors.info;
      case 'delete':
        return colors.error;
      case 'login':
        return colors.primary;
      case 'logout':
        return colors.warning;
      default:
        return colors.textSecondary;
    }
  };

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleString('tr-TR');
  };

  return (
    <ScrollView 
      style={[styles.container, { backgroundColor: colors.canvas }]}
      contentContainerStyle={{ paddingBottom: spacing.xxl }}
    >
      <View style={[styles.header, { backgroundColor: colors.primary }]}>
        <View>
          <Text style={styles.headerTitle}>Denetim Kayıtları</Text>
          <Text style={styles.headerSubtitle}>Sistem aktivite logları</Text>
        </View>
      </View>

      <View style={[styles.contentContainer, { paddingHorizontal: spacing.lg }]}>
        <View style={styles.filterRow}>
          {['all', 'create', 'update', 'delete'].map((item) => (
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
                {item === 'all' ? 'Tümü' : item.charAt(0).toUpperCase() + item.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={[styles.listTitle, { color: colors.text }]}>
          Kayıtlar ({logs?.length || 0})
        </Text>

        {isLoading ? (
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>Yükleniyor...</Text>
          </View>
        ) : logs?.length > 0 ? (
          logs.map((log: any, index: number) => (
            <Card key={log.ID || log.id || index} shadow="sm">
              <View style={styles.logRow}>
                <View
                  style={[styles.logIcon, { backgroundColor: `${getLogColor(log.Action || log.action || log.action_type)}20`, borderRadius: borderRadius.round }]}
                >
                  <MaterialIcons
                    name={getLogIcon(log.Action || log.action || log.action_type)}
                    size={20}
                    color={getLogColor(log.Action || log.action || log.action_type)}
                  />
                </View>
                <View style={styles.logContent}>
                  <View style={styles.logHeader}>
                    <Text style={[styles.logAction, { color: colors.text }]}>
                      {log.Action || log.action || log.action_type || '-'}
                    </Text>
                    <Text style={[styles.logTimestamp, { color: colors.textSecondary }]}>
                      {formatTimestamp(log.Timestamp || log.timestamp || log.created_at || '-')}
                    </Text>
                  </View>
                  <Text style={[styles.logEntity, { color: colors.textSecondary }]}>
                    {log.Entity || log.entity || log.entity_type || '-'}
                  </Text>
                  {(log.Description || log.description) && (
                    <Text style={[styles.logDescription, { color: colors.textSecondary }]}>
                      {log.Description || log.description || '-'}
                    </Text>
                  )}
                  {(log.UserName || log.user_name || log.user) && (
                    <View style={styles.logUser}>
                      <MaterialIcons name="person" size={14} color={colors.border} />
                      <Text style={[styles.logUserName, { color: colors.textSecondary }]}>
                        {log.UserName || log.user_name || log.user || '-'}
                      </Text>
                    </View>
                  )}
                </View>
              </View>
            </Card>
          ))
        ) : (
          <View style={styles.emptyContainer}>
            <MaterialIcons name="history" size={64} color={colors.border} />
            <Text style={[styles.emptyTitle, { color: colors.textSecondary }]}>Kayıt bulunamadı</Text>
            <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>Denetim kayıtları burada görüntülenecek</Text>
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
  headerTitle: {
    color: 'white',
    fontSize: 20,
    fontWeight: 'bold',
  },
  headerSubtitle: {
    color: 'rgba(255, 255, 255, 0.8)',
    marginTop: 4,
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
    fontSize: 14,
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
  logRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  logIcon: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logContent: {
    marginLeft: 12,
    flex: 1,
  },
  logHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  logAction: {
    fontWeight: '600',
    flex: 1,
  },
  logTimestamp: {
    fontSize: 12,
    marginLeft: 8,
  },
  logEntity: {
    fontSize: 14,
    marginTop: 4,
  },
  logDescription: {
    fontSize: 14,
    marginTop: 4,
  },
  logUser: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  logUserName: {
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
