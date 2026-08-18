import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { MaterialIcons } from '@expo/vector-icons';
import { Card } from '@/components/ui';
import { systemLogsAPI } from '@/services/api';
import { useTheme } from '@/components/ui/ThemeProvider';

export default function LogsScreen() {
  const [filter, setFilter] = useState('all');
  const { colors, spacing, borderRadius } = useTheme();

  const { data: logs, isLoading } = useQuery({
    queryKey: ['system-logs', filter],
    queryFn: () => systemLogsAPI.getAll(filter),
  });

  const getLogIcon = (level: string) => {
    if (!level) return 'info';
    switch (level.toLowerCase()) {
      case 'error':
        return 'error';
      case 'warning':
        return 'warning';
      case 'info':
        return 'info';
      case 'debug':
        return 'bug-report';
      default:
        return 'info';
    }
  };

  const getLogColor = (level: string) => {
    if (!level) return colors.textSecondary;
    switch (level.toLowerCase()) {
      case 'error':
        return colors.error;
      case 'warning':
        return colors.warning;
      case 'info':
        return colors.info;
      case 'debug':
        return colors.textSecondary;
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
          <Text style={styles.headerTitle}>Sistem Logları</Text>
          <Text style={styles.headerSubtitle}>Sistem loglarını görüntüleyin</Text>
        </View>
      </View>

      <View style={[styles.contentContainer, { paddingHorizontal: spacing.lg }]}>
        <View style={styles.filterRow}>
          {['all', 'error', 'warning', 'info'].map((item) => (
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
          Log Kayıtları ({logs?.length || 0})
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
                  style={[styles.logIcon, { backgroundColor: `${getLogColor(log.Level || log.level || log.log_level)}20`, borderRadius: borderRadius.round }]}
                >
                  <MaterialIcons
                    name={getLogIcon(log.Level || log.level || log.log_level)}
                    size={20}
                    color={getLogColor(log.Level || log.level || log.log_level)}
                  />
                </View>
                <View style={styles.logContent}>
                  <View style={styles.logHeader}>
                    <Text style={[styles.logLevel, { color: colors.text }]}>
                      {(log.Level || log.level || log.log_level || 'INFO')?.toUpperCase()}
                    </Text>
                    <Text style={[styles.logTimestamp, { color: colors.textSecondary }]}>
                      {formatTimestamp(log.Timestamp || log.timestamp || log.created_at || '-')}
                    </Text>
                  </View>
                  <Text style={[styles.logMessage, { color: colors.text }]}>
                    {log.Message || log.message || log.log_message || '-'}
                  </Text>
                  {(log.Source || log.source) && (
                    <Text style={[styles.logSource, { color: colors.textSecondary }]}>
                      Kaynak: {log.Source || log.source || '-'}
                    </Text>
                  )}
                </View>
              </View>
            </Card>
          ))
        ) : (
          <View style={styles.emptyContainer}>
            <MaterialIcons name="description" size={64} color={colors.border} />
            <Text style={[styles.emptyTitle, { color: colors.textSecondary }]}>Log kaydı bulunamadı</Text>
            <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>Sistem logları burada görüntülenecek</Text>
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
  logLevel: {
    fontWeight: '600',
    flex: 1,
  },
  logTimestamp: {
    fontSize: 12,
    marginLeft: 8,
  },
  logMessage: {
    fontSize: 14,
    marginTop: 4,
  },
  logSource: {
    fontSize: 12,
    marginTop: 4,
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
