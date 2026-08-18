import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { MaterialIcons } from '@expo/vector-icons';
import { Card } from '@/components/ui';
import { api } from '@/services/api';
import { useTheme } from '@/components/ui/ThemeProvider';

export default function FacilityUsageReportsScreen() {
  const [selectedPeriod, setSelectedPeriod] = useState('week');
  const [selectedFacility, setSelectedFacility] = useState('all');
  const { colors, spacing, borderRadius } = useTheme();

  const { data: reports, isLoading } = useQuery({
    queryKey: ['facility-reports', selectedPeriod, selectedFacility],
    queryFn: () => api.get(`/facility-reports?period=${selectedPeriod}&facility=${selectedFacility}`),
  });

  const { data: facilities } = useQuery({
    queryKey: ['facilities'],
    queryFn: () => api.get('/api/facilities'),
  });

  const periods = [
    { id: 'day', label: 'Günlük' },
    { id: 'week', label: 'Haftalık' },
    { id: 'month', label: 'Aylık' },
    { id: 'year', label: 'Yıllık' },
  ];

  const getUsageColor = (percentage: number) => {
    if (percentage >= 80) return colors.error;
    if (percentage >= 60) return colors.warning;
    if (percentage >= 40) return colors.info;
    return colors.success;
  };

  return (
    <ScrollView 
      style={[styles.container, { backgroundColor: colors.canvas }]}
      contentContainerStyle={{ paddingBottom: spacing.xxl }}
    >
      <View style={[styles.header, { backgroundColor: colors.primary }]}>
        <View>
          <Text style={styles.headerTitle}>Tesis Kullanım Raporları</Text>
          <Text style={styles.headerSubtitle}>Tesis kullanım istatistikleri</Text>
        </View>
      </View>

      <View style={[styles.contentContainer, { paddingHorizontal: spacing.lg }]}>
        <View style={styles.filterRow}>
          {periods.map((period) => (
            <TouchableOpacity
              key={period.id}
              onPress={() => setSelectedPeriod(period.id)}
              activeOpacity={0.6}
              style={[
                styles.filterButton,
                selectedPeriod === period.id 
                  ? { backgroundColor: colors.primary } 
                  : { backgroundColor: colors.border },
                { borderRadius: borderRadius.round, paddingHorizontal: spacing.md, paddingVertical: spacing.sm }
              ]}
            >
              <Text
                style={[
                  styles.filterButtonText,
                  selectedPeriod === period.id 
                    ? { color: '#fff' } 
                    : { color: colors.text }
                ]}
              >
                {period.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.filterRow}>
          <TouchableOpacity
            onPress={() => setSelectedFacility('all')}
            activeOpacity={0.6}
            style={[
              styles.filterButton,
              selectedFacility === 'all' 
                ? { backgroundColor: colors.primary } 
                : { backgroundColor: colors.border },
              { borderRadius: borderRadius.round, paddingHorizontal: spacing.md, paddingVertical: spacing.sm }
            ]}
          >
            <Text
              style={[
                styles.filterButtonText,
                selectedFacility === 'all' 
                  ? { color: '#fff' } 
                  : { color: colors.text }
              ]}
            >
              Tüm Tesisler
            </Text>
          </TouchableOpacity>
          {facilities?.slice(0, 3).map((facility: any) => (
            <TouchableOpacity
              key={facility.ID}
              onPress={() => setSelectedFacility(facility.ID)}
              activeOpacity={0.6}
              style={[
                styles.filterButton,
                selectedFacility === facility.ID 
                  ? { backgroundColor: colors.primary } 
                  : { backgroundColor: colors.border },
                { borderRadius: borderRadius.round, paddingHorizontal: spacing.md, paddingVertical: spacing.sm }
              ]}
            >
              <Text
                style={[
                  styles.filterButtonText,
                  selectedFacility === facility.ID 
                    ? { color: '#fff' } 
                    : { color: colors.text }
                ]}
              >
                {facility.Name}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {isLoading ? (
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>Yükleniyor...</Text>
          </View>
        ) : reports?.length > 0 ? (
          reports.map((report: any, index: number) => (
            <Card key={report.ID || index} shadow="sm">
              <View style={styles.reportHeader}>
                <View style={styles.reportInfo}>
                  <View style={[styles.reportIcon, { backgroundColor: `${colors.primary}20`, borderRadius: borderRadius.round }]}>
                    <MaterialIcons name="bar-chart" size={20} color={colors.primary} />
                  </View>
                  <View style={styles.reportDetails}>
                    <Text style={[styles.reportName, { color: colors.text }]}>{report.FacilityName}</Text>
                    <Text style={[styles.reportPeriod, { color: colors.textSecondary }]}>{report.Period}</Text>
                  </View>
                </View>
                <View
                  style={[styles.usageBadge, { backgroundColor: `${getUsageColor(report.UsagePercentage)}20`, borderRadius: borderRadius.round }]}
                >
                  <Text
                    style={[styles.usageBadgeText, { color: getUsageColor(report.UsagePercentage) }]}
                  >
                    %{report.UsagePercentage}
                  </Text>
                </View>
              </View>

              <View style={[styles.progressBarContainer, { backgroundColor: colors.border, borderRadius: borderRadius.round }]}>
                <View
                  style={[
                    styles.progressBar,
                    {
                      width: `${report.UsagePercentage}%`,
                      backgroundColor: getUsageColor(report.UsagePercentage),
                    },
                    { borderRadius: borderRadius.round }
                  ]}
                />
              </View>

              <View style={styles.reportStats}>
                <View style={styles.statItem}>
                  <MaterialIcons name="people" size={16} color={colors.border} />
                  <Text style={[styles.statText, { color: colors.textSecondary }]}>
                    {report.TotalVisits} ziyaret
                  </Text>
                </View>
                <View style={styles.statItem}>
                  <MaterialIcons name="schedule" size={16} color={colors.border} />
                  <Text style={[styles.statText, { color: colors.textSecondary }]}>
                    {report.AverageDuration} dk/ziyaret
                  </Text>
                </View>
                <View style={styles.statItem}>
                  <MaterialIcons name="trending-up" size={16} color={colors.border} />
                  <Text style={[styles.statText, { color: colors.textSecondary }]}>
                    %{report.Change}
                  </Text>
                </View>
              </View>
            </Card>
          ))
        ) : (
          <View style={styles.emptyContainer}>
            <MaterialIcons name="bar-chart" size={64} color={colors.border} />
            <Text style={[styles.emptyTitle, { color: colors.textSecondary }]}>Rapor bulunamadı</Text>
            <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>Seçilen dönem için veri mevcut değil</Text>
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
  },
  filterButton: {},
  filterButtonText: {
    fontSize: 14,
    fontWeight: '500',
  },
  loadingContainer: {
    paddingVertical: 32,
    alignItems: 'center',
  },
  loadingText: {},
  reportHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  reportInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  reportIcon: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  reportDetails: {
    marginLeft: 12,
  },
  reportName: {
    fontWeight: '600',
  },
  reportPeriod: {
    fontSize: 14,
  },
  usageBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  usageBadgeText: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  progressBarContainer: {
    height: 8,
    marginBottom: 12,
  },
  progressBar: {
    height: 8,
  },
  reportStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statText: {
    fontSize: 14,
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
