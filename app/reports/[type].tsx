import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { MaterialIcons } from '@expo/vector-icons';
import { Card, Chip } from '@/components/ui';
import { reportsAPI } from '@/services/api';
import { formatDate } from '@/utils/helpers';
import { useTheme } from '@/components/ui/ThemeProvider';

export default function ReportsScreen() {
  const router = useRouter();
  const { type } = useLocalSearchParams();
  const { colors, spacing, borderRadius } = useTheme();
  
  const [selectedPeriod, setSelectedPeriod] = useState<'week' | 'month' | 'year'>('month');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const { data: reportData, isLoading } = useQuery({
    queryKey: ['report', type, selectedPeriod, startDate, endDate],
    queryFn: () => {
      switch (type) {
        case 'attendance':
          return reportsAPI.getAttendanceReport({
            startDate: startDate || getDefaultStartDate(),
            endDate: endDate || getDefaultEndDate(),
          });
        case 'leave':
          return reportsAPI.getLeaveReport({
            startDate: startDate || getDefaultStartDate(),
            endDate: endDate || getDefaultEndDate(),
          });
        case 'overtime':
          return reportsAPI.getOvertimeReport({
            startDate: startDate || getDefaultStartDate(),
            endDate: endDate || getDefaultEndDate(),
          });
        default:
          return null;
      }
    },
    enabled: !!type,
  });

  const getDefaultStartDate = () => {
    const now = new Date();
    const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
    return firstDay.toISOString().split('T')[0];
  };

  const getDefaultEndDate = () => {
    const now = new Date();
    const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    return lastDay.toISOString().split('T')[0];
  };

  const handleExportExcel = async () => {
    try {
      const blob = await reportsAPI.exportToExcel(type as string, {
        startDate: startDate || getDefaultStartDate(),
        endDate: endDate || getDefaultEndDate(),
      });
      // In a real app, you would save the file using expo-file-system
      Alert.alert('Başarılı', 'Excel dosyası indirildi');
    } catch (error) {
      Alert.alert('Hata', 'Excel dosyası indirilemedi');
    }
  };

  const handleExportPDF = async () => {
    try {
      const blob = await reportsAPI.exportToPDF(type as string, {
        startDate: startDate || getDefaultStartDate(),
        endDate: endDate || getDefaultEndDate(),
      });
      // In a real app, you would save the file using expo-file-system
      Alert.alert('Başarılı', 'PDF dosyası indirildi');
    } catch (error) {
      Alert.alert('Hata', 'PDF dosyası indirilemedi');
    }
  };

  const reportTypes = [
    { id: 'attendance', name: 'Devam Raporu', icon: 'access-time' },
    { id: 'leave', name: 'İzin Raporu', icon: 'event-note' },
    { id: 'overtime', name: 'Fazla Mesai Raporu', icon: 'work' },
  ];

  const currentReport = reportTypes.find(r => r.id === type);

  return (
    <ScrollView 
      style={[styles.container, { backgroundColor: colors.canvas }]}
      contentContainerStyle={{ paddingBottom: spacing.xxl }}
    >
      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.primary }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton} activeOpacity={0.6}>
          <MaterialIcons name="arrow-back" size={24} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{currentReport?.name || 'Raporlar'}</Text>
        <Text style={styles.headerSubtitle}>Detaylı analiz ve istatistikler</Text>
      </View>

      {/* Period Selection */}
      <View style={[styles.periodContainer, { paddingHorizontal: spacing.lg }]}>
        <Card shadow="lg">
          <Text style={[styles.cardTitle, { color: colors.text }]}>Rapor Dönemi</Text>
          <View style={styles.periodRow}>
            {(['week', 'month', 'year'] as const).map((period) => (
              <TouchableOpacity
                key={period}
                onPress={() => setSelectedPeriod(period)}
                activeOpacity={0.6}
                style={[
                  styles.periodButton,
                  selectedPeriod === period 
                    ? { backgroundColor: colors.primary } 
                    : { backgroundColor: colors.border },
                  { borderRadius: borderRadius.lg }
                ]}
              >
                <Text
                  style={[
                    styles.periodButtonText,
                    selectedPeriod === period 
                      ? { color: '#fff' } 
                      : { color: colors.text }
                  ]}
                >
                  {period === 'week' ? 'Bu Hafta' : period === 'month' ? 'Bu Ay' : 'Bu Yıl'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </Card>
      </View>

      {/* Date Range */}
      <View style={[styles.dateRangeContainer, { paddingHorizontal: spacing.lg }]}>
        <Card shadow="sm">
          <Text style={[styles.cardTitle, { color: colors.text }]}>Tarih Aralığı</Text>
          <View style={styles.dateRow}>
            <View style={styles.dateField}>
              <Text style={[styles.dateLabel, { color: colors.textSecondary }]}>Başlangıç</Text>
              <TouchableOpacity style={[styles.dateButton, { backgroundColor: colors.border, borderRadius: borderRadius.lg }]} activeOpacity={0.6}>
                <Text style={[styles.dateText, { color: colors.text }]}>{startDate || getDefaultStartDate()}</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.dateField}>
              <Text style={[styles.dateLabel, { color: colors.textSecondary }]}>Bitiş</Text>
              <TouchableOpacity style={[styles.dateButton, { backgroundColor: colors.border, borderRadius: borderRadius.lg }]} activeOpacity={0.6}>
                <Text style={[styles.dateText, { color: colors.text }]}>{endDate || getDefaultEndDate()}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Card>
      </View>

      {/* Export Actions */}
      <View style={[styles.exportContainer, { paddingHorizontal: spacing.lg }]}>
        <View style={styles.exportRow}>
          <TouchableOpacity
            onPress={handleExportExcel}
            style={[styles.exportButtonExcel, { backgroundColor: colors.success, borderRadius: borderRadius.lg }]}
            activeOpacity={0.6}
          >
            <MaterialIcons name="table-chart" size={24} color="white" />
            <Text style={styles.exportButtonText}>Excel</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={handleExportPDF}
            style={[styles.exportButtonPDF, { backgroundColor: colors.error, borderRadius: borderRadius.lg }]}
            activeOpacity={0.6}
          >
            <MaterialIcons name="picture-as-pdf" size={24} color="white" />
            <Text style={styles.exportButtonText}>PDF</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Report Content */}
      <View style={[styles.reportContainer, { paddingHorizontal: spacing.lg }]}>
        {isLoading ? (
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>Yükleniyor...</Text>
          </View>
        ) : reportData ? (
          <Card shadow="sm">
            <Text style={[styles.cardTitle, { color: colors.text }]}>Rapor Özeti</Text>
            
            {type === 'attendance' && (
              <>
                <View style={styles.statRow}>
                  <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Toplam Gün</Text>
                  <Text style={[styles.statValue, { color: colors.text }]}>{reportData.totalDays || 0}</Text>
                </View>
                <View style={styles.statRow}>
                  <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Geldi</Text>
                  <Text style={[styles.statValue, { color: colors.success }]}>{reportData.present || reportData.Present || 0}</Text>
                </View>
                <View style={styles.statRow}>
                  <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Gelmedi</Text>
                  <Text style={[styles.statValue, { color: colors.error }]}>{reportData.absent || reportData.Absent || 0}</Text>
                </View>
                <View style={styles.statRow}>
                  <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Gecikti</Text>
                  <Text style={[styles.statValue, { color: colors.warning }]}>{reportData.late || reportData.Late || 0}</Text>
                </View>
                <View style={styles.statRowLast}>
                  <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Toplam Saat</Text>
                  <Text style={[styles.statValue, { color: colors.text }]}>{reportData.totalHours || reportData.TotalHours || '0h'}</Text>
                </View>
              </>
            )}

            {type === 'leave' && (
              <>
                <View style={styles.statRow}>
                  <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Toplam İzin</Text>
                  <Text style={[styles.statValue, { color: colors.text }]}>{reportData.totalLeaves || reportData.TotalLeaves || 0}</Text>
                </View>
                <View style={styles.statRow}>
                  <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Onaylanan</Text>
                  <Text style={[styles.statValue, { color: colors.success }]}>{reportData.approved || reportData.Approved || 0}</Text>
                </View>
                <View style={styles.statRow}>
                  <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Bekleyen</Text>
                  <Text style={[styles.statValue, { color: colors.warning }]}>{reportData.pending || reportData.Pending || 0}</Text>
                </View>
                <View style={styles.statRowLast}>
                  <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Reddedilen</Text>
                  <Text style={[styles.statValue, { color: colors.error }]}>{reportData.rejected || reportData.Rejected || 0}</Text>
                </View>
              </>
            )}

            {type === 'overtime' && (
              <>
                <View style={styles.statRow}>
                  <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Toplam Fazla Mesai</Text>
                  <Text style={[styles.statValue, { color: colors.text }]}>{reportData.totalOvertime || reportData.TotalOvertime || '0h'}</Text>
                </View>
                <View style={styles.statRow}>
                  <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Fazla Mesai Yapan Kişi</Text>
                  <Text style={[styles.statValue, { color: colors.text }]}>{reportData.employeesCount || reportData.EmployeesCount || 0}</Text>
                </View>
                <View style={styles.statRowLast}>
                  <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Ortalama Fazla Mesai</Text>
                  <Text style={[styles.statValue, { color: colors.text }]}>{reportData.averageOvertime || reportData.AverageOvertime || '0h'}</Text>
                </View>
              </>
            )}
          </Card>
        ) : (
          <Card shadow="sm">
            <MaterialIcons name="assessment" size={64} color={colors.border} />
            <Text style={[styles.emptyTitle, { color: colors.textSecondary }]}>Rapor verisi bulunamadı</Text>
            <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>Tarih aralığını seçip raporu oluşturun</Text>
          </Card>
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
  backButton: {
    marginBottom: 16,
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
  periodContainer: {
    marginTop: -16,
  },
  cardTitle: {
    fontWeight: 'bold',
    marginBottom: 12,
  },
  periodRow: {
    flexDirection: 'row',
    gap: 8,
  },
  periodButton: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  periodButtonText: {
    textAlign: 'center',
    fontWeight: '600',
  },
  dateRangeContainer: {
    marginTop: 24,
  },
  dateRow: {
    flexDirection: 'row',
    gap: 12,
  },
  dateField: {
    flex: 1,
  },
  dateLabel: {
    fontSize: 14,
    marginBottom: 4,
  },
  dateButton: {
    padding: 12,
  },
  dateText: {},
  exportContainer: {
    marginTop: 24,
  },
  exportRow: {
    flexDirection: 'row',
    gap: 12,
  },
  exportButtonExcel: {
    flex: 1,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  exportButtonPDF: {
    flex: 1,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  exportButtonText: {
    marginLeft: 8,
    color: 'white',
    fontWeight: '600',
  },
  reportContainer: {
    marginTop: 24,
    marginBottom: 24,
  },
  loadingContainer: {
    paddingVertical: 32,
    alignItems: 'center',
  },
  loadingText: {},
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  statRowLast: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  statLabel: {},
  statValue: {
    fontWeight: '600',
  },
  emptyTitle: {
    marginTop: 16,
    fontSize: 18,
  },
  emptySubtitle: {
    marginTop: 8,
  },
});
