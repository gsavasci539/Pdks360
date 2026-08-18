import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { MaterialIcons } from '@expo/vector-icons';
import { Card } from '@/components/ui';
import { api } from '@/services/api';
import { useTheme } from '@/components/ui/ThemeProvider';

export default function PerformanceScreen() {
  const [selectedPeriod, setSelectedPeriod] = useState('month');
  const [selectedDepartment, setSelectedDepartment] = useState('all');
  const { colors, spacing, borderRadius } = useTheme();

  const { data: performanceData, isLoading } = useQuery({
    queryKey: ['performance', selectedPeriod, selectedDepartment],
    queryFn: () => api.get(`/performance?period=${selectedPeriod}&department=${selectedDepartment}`),
  });

  const { data: departments } = useQuery({
    queryKey: ['departments'],
    queryFn: () => api.get('/api/departments'),
  });

  const periods = [
    { id: 'week', label: 'Haftalık' },
    { id: 'month', label: 'Aylık' },
    { id: 'quarter', label: '3 Aylık' },
    { id: 'year', label: 'Yıllık' },
  ];

  const getPerformanceColor = (score: number) => {
    if (score >= 90) return colors.success;
    if (score >= 75) return colors.info;
    if (score >= 60) return colors.warning;
    return colors.error;
  };

  const getPerformanceLabel = (score: number) => {
    if (score >= 90) return 'Mükemmel';
    if (score >= 75) return 'İyi';
    if (score >= 60) return 'Orta';
    return 'Geliştirilmeli';
  };

  return (
    <ScrollView 
      style={[styles.container, { backgroundColor: colors.canvas }]}
      contentContainerStyle={{ paddingBottom: spacing.xxl }}
    >
      <View style={[styles.header, { backgroundColor: colors.primary }]}>
        <View>
          <Text style={styles.headerTitle}>Performans Değerlendirme</Text>
          <Text style={styles.headerSubtitle}>Personel performans analizleri</Text>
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
            onPress={() => setSelectedDepartment('all')}
            activeOpacity={0.6}
            style={[
              styles.filterButton,
              selectedDepartment === 'all' 
                ? { backgroundColor: colors.primary } 
                : { backgroundColor: colors.border },
              { borderRadius: borderRadius.round, paddingHorizontal: spacing.md, paddingVertical: spacing.sm }
            ]}
          >
            <Text
              style={[
                styles.filterButtonText,
                selectedDepartment === 'all' 
                  ? { color: '#fff' } 
                  : { color: colors.text }
              ]}
            >
              Tüm Departmanlar
            </Text>
          </TouchableOpacity>
          {departments?.slice(0, 3).map((dept: any) => (
            <TouchableOpacity
              key={dept.ID}
              onPress={() => setSelectedDepartment(dept.ID)}
              activeOpacity={0.6}
              style={[
                styles.filterButton,
                selectedDepartment === dept.ID 
                  ? { backgroundColor: colors.primary } 
                  : { backgroundColor: colors.border },
                { borderRadius: borderRadius.round, paddingHorizontal: spacing.md, paddingVertical: spacing.sm }
              ]}
            >
              <Text
                style={[
                  styles.filterButtonText,
                  selectedDepartment === dept.ID 
                    ? { color: '#fff' } 
                    : { color: colors.text }
                ]}
              >
                {dept.DepartmentName}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {isLoading ? (
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>Yükleniyor...</Text>
          </View>
        ) : performanceData?.length > 0 ? (
          performanceData.map((perf: any, index: number) => (
            <Card key={perf.ID || index} shadow="sm">
              <View style={styles.perfHeader}>
                <View style={styles.perfInfo}>
                  <View style={[styles.perfIcon, { backgroundColor: `${colors.warning}20`, borderRadius: borderRadius.round }]}>
                    <MaterialIcons name="person" size={20} color={colors.warning} />
                  </View>
                  <View style={styles.perfDetails}>
                    <Text style={[styles.perfName, { color: colors.text }]}>{perf.EmployeeName || perf.employee_name || perf.employee || 'Bilinmeyen Çalışan'}</Text>
                    <Text style={[styles.perfDept, { color: colors.textSecondary }]}>{perf.Department || perf.department || perf.dept || '-'}</Text>
                  </View>
                </View>
                <View
                  style={[styles.scoreBadge, { backgroundColor: `${getPerformanceColor(perf.Score || perf.score || 0)}20` }]}
                >
                  <Text
                    style={[styles.scoreText, { color: getPerformanceColor(perf.Score || perf.score || 0) }]}
                  >
                    {perf.Score || perf.score || 0}
                  </Text>
                </View>
              </View>

              <View style={[styles.progressBarContainer, { backgroundColor: colors.border, borderRadius: borderRadius.round }]}>
                <View
                  style={[
                    styles.progressBar,
                    {
                      width: `${perf.Score || perf.score || 0}%`,
                      backgroundColor: getPerformanceColor(perf.Score || perf.score || 0),
                    },
                    { borderRadius: borderRadius.round }
                  ]}
                />
              </View>

              <View style={styles.perfFooter}>
                <Text
                  style={[styles.perfLabel, { color: getPerformanceColor(perf.Score || perf.score || 0) }]}
                >
                  {getPerformanceLabel(perf.Score || perf.score || 0)}
                </Text>
                <View style={styles.changeInfo}>
                  <MaterialIcons name="trending-up" size={16} color={colors.border} />
                  <Text style={[styles.changeText, { color: colors.textSecondary }]}>
                    %{perf.Change || perf.change || 0}
                  </Text>
                </View>
              </View>

              <View style={styles.perfStats}>
                <View style={styles.statsRow}>
                  <View style={styles.statItem}>
                    <MaterialIcons name="schedule" size={14} color={colors.border} />
                    <Text style={[styles.statText, { color: colors.textSecondary }]}>
                      {perf.AttendanceRate}% Katılım
                    </Text>
                  </View>
                  <View style={styles.statItem}>
                    <MaterialIcons name="task-alt" size={14} color={colors.border} />
                    <Text style={[styles.statText, { color: colors.textSecondary }]}>
                      {perf.TaskCompletionRate}% Görev
                    </Text>
                  </View>
                </View>
              </View>
            </Card>
          ))
        ) : (
          <View style={styles.emptyContainer}>
            <MaterialIcons name="assessment" size={64} color={colors.border} />
            <Text style={[styles.emptyTitle, { color: colors.textSecondary }]}>Veri bulunamadı</Text>
            <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>Seçilen dönem için performans verisi mevcut değil</Text>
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
  perfHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  perfInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  perfIcon: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  perfDetails: {
    marginLeft: 12,
    flex: 1,
  },
  perfName: {
    fontWeight: '600',
  },
  perfDept: {
    fontSize: 14,
  },
  scoreBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  scoreText: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  progressBarContainer: {
    height: 8,
    marginBottom: 12,
  },
  progressBar: {
    height: 8,
  },
  perfFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  perfLabel: {
    fontSize: 14,
    fontWeight: '500',
  },
  changeInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  changeText: {
    fontSize: 14,
    marginLeft: 4,
  },
  perfStats: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statText: {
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
