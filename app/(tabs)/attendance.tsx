import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert, PermissionsAndroid, Platform, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { MaterialIcons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { Card, Button, Chip } from '@/components/ui';
import { attendanceAPI } from '@/services/api';
import { formatDate, formatTime } from '@/utils/helpers';
import { useAuth } from '@/store/authStore';
import { useTheme } from '@/components/ui/ThemeProvider';

export default function AttendanceScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const { colors, spacing, borderRadius } = useTheme();
  
  const [currentLocation, setCurrentLocation] = useState<any>(null);
  const [locationPermission, setLocationPermission] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState<'today' | 'week' | 'month' | 'year'>('today');

  // Request location permission
  useEffect(() => {
    requestLocationPermission();
  }, []);

  const requestLocationPermission = async () => {
    try {
      if (Platform.OS === 'android') {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION
        );
        setLocationPermission(granted === PermissionsAndroid.RESULTS.GRANTED);
      } else {
        const { status } = await Location.requestForegroundPermissionsAsync();
        setLocationPermission(status === 'granted');
      }

      if (locationPermission) {
        getCurrentLocation();
      }
    } catch (err) {
      // Silent fail - location permission error
    }
  };

  const getCurrentLocation = async () => {
    try {
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });
      setCurrentLocation({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      });
    } catch (err) {
      // Silent fail - location error
    }
  };

  // Fetch attendance records
  const { data: attendanceData, isLoading } = useQuery({
    queryKey: ['attendance', selectedFilter],
    queryFn: () => attendanceAPI.getAttendance(selectedFilter),
    staleTime: 1000 * 60 * 2, // 2 minutes
  });

  // Check-in mutation
  const checkInMutation = useMutation({
    mutationFn: attendanceAPI.checkIn,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['attendance'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
      Alert.alert('Başarılı', 'Giriş başarıyla kaydedildi');
    },
    onError: (error: any) => {
      Alert.alert('Hata', error.message || 'Giriş kaydedilemedi');
    },
  });

  // Check-out mutation
  const checkOutMutation = useMutation({
    mutationFn: attendanceAPI.checkOut,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['attendance'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
      Alert.alert('Başarılı', 'Çıkış başarıyla kaydedildi');
    },
    onError: (error: any) => {
      Alert.alert('Hata', error.message || 'Çıkış kaydedilemedi');
    },
  });

  const handleCheckIn = async () => {
    if (!locationPermission) {
      Alert.alert('İzin Gerekli', 'Konum izni gerekiyor');
      await requestLocationPermission();
      return;
    }

    if (!currentLocation) {
      await getCurrentLocation();
    }

    checkInMutation.mutate({
      latitude: currentLocation?.latitude,
      longitude: currentLocation?.longitude,
      employeeId: user?.id || '',
    });
  };

  const handleCheckOut = async () => {
    if (!locationPermission) {
      Alert.alert('İzin Gerekli', 'Konum izni gerekiyor');
      await requestLocationPermission();
      return;
    }

    if (!currentLocation) {
      await getCurrentLocation();
    }

    checkOutMutation.mutate({
      latitude: currentLocation?.latitude,
      longitude: currentLocation?.longitude,
      employeeId: user?.id || '',
    });
  };

  const handleQRScan = () => {
    router.push('/attendance/qr-scan');
  };

  const hasCheckedIn = attendanceData?.today?.checkIn;
  const hasCheckedOut = attendanceData?.today?.checkOut;

  return (
    <ScrollView 
      style={[styles.container, { backgroundColor: colors.canvas }]}
      contentContainerStyle={{ paddingBottom: spacing.xxl }}
      testID="attendance-screen"
    >
      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.primary }]}>
        <Text style={styles.headerTitle}>Devam Kontrolü</Text>
        <Text style={styles.headerSubtitle} testID="attendance-date">
          {formatDate(new Date(), 'dd MMMM yyyy, EEEE')}
        </Text>
      </View>

      {/* Quick Actions */}
      <View style={[styles.quickActionsContainer, { paddingHorizontal: spacing.lg }]}>
        <Card shadow="lg">
          <View style={styles.buttonRow}>
            <Button
              title="Giriş Yap"
              icon="login"
              onPress={handleCheckIn}
              loading={checkInMutation.isPending}
              disabled={hasCheckedIn}
              style={[
                styles.button,
                { backgroundColor: hasCheckedIn ? colors.border : colors.success }
              ] as any}
              testID="check-in-button"
            />
            <Button
              title="Çıkış Yap"
              icon="logout"
              onPress={handleCheckOut}
              loading={checkOutMutation.isPending}
              disabled={!hasCheckedIn || hasCheckedOut}
              style={[
                styles.button,
                { backgroundColor: !hasCheckedIn || hasCheckedOut ? colors.border : colors.error }
              ] as any}
              testID="check-out-button"
            />
          </View>

          <TouchableOpacity
            onPress={handleQRScan}
            activeOpacity={0.6}
            style={[styles.qrButton, { backgroundColor: colors.canvas, borderRadius: borderRadius.lg }]}
            testID="qr-scan-button"
          >
            <MaterialIcons name="qr-code-scanner" size={24} color={colors.info} />
            <Text style={[styles.qrButtonText, { color: colors.text }]}>QR Kod ile Giriş/Çıkış</Text>
          </TouchableOpacity>

          {currentLocation && (
            <View style={styles.locationRow} testID="location-info">
              <MaterialIcons name="location-on" size={16} color={colors.success} />
              <Text style={[styles.locationText, { color: colors.textSecondary }]}>
                Konum: {currentLocation.latitude.toFixed(4)}, {currentLocation.longitude.toFixed(4)}
              </Text>
            </View>
          )}
        </Card>
      </View>

      {/* Today's Status */}
      <View style={[styles.statusContainer, { paddingHorizontal: spacing.lg }]}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Bugünün Durumu</Text>
        <Card shadow="md">
          <View style={styles.statusRow}>
            <View style={styles.statusItem}>
              <Text style={[styles.statusLabel, { color: colors.textSecondary }]}>Giriş Saati</Text>
              <Text style={[styles.statusValue, { color: colors.text }]}>
                {attendanceData?.today?.checkIn ? formatTime(attendanceData.today.checkIn) : '--:--'}
              </Text>
            </View>
            <View style={[styles.statusItem, styles.statusItemCenter]}>
              <Text style={[styles.statusLabel, { color: colors.textSecondary }]}>Çıkış Saati</Text>
              <Text style={[styles.statusValue, { color: colors.text }]}>
                {attendanceData?.today?.checkOut ? formatTime(attendanceData.today.checkOut) : '--:--'}
              </Text>
            </View>
            <View style={[styles.statusItem, styles.statusItemEnd]}>
              <Text style={[styles.statusLabel, { color: colors.textSecondary }]}>Toplam Süre</Text>
              <Text style={[styles.statusValue, styles.statusValuePrimary, { color: colors.primary }]}>
                {attendanceData?.today?.totalHours || '0h'}
              </Text>
            </View>
          </View>

          <View style={[styles.divider, { backgroundColor: colors.border }]} />

          <View style={styles.statusDetailsRow}>
            <View>
              <Text style={[styles.statusLabel, { color: colors.textSecondary }]}>Durum</Text>
              <Chip
                label={hasCheckedIn ? (hasCheckedOut ? 'Tamamlandı' : 'İçeride') : 'Giriş Yapılmadı'}
                color={hasCheckedIn ? (hasCheckedOut ? 'success' : 'warning') : 'error'}
              />
            </View>
            <View>
              <Text style={[styles.statusLabel, { color: colors.textSecondary }]}>Gecikme</Text>
              <Text style={[styles.statusValueSmall, { color: colors.text }]}>
                {attendanceData?.today?.isLate ? 'Evet' : 'Hayır'}
              </Text>
            </View>
          </View>
        </Card>
      </View>

      {/* Filter Tabs */}
      <View style={[styles.filterContainer, { paddingHorizontal: spacing.lg }]}>
        <View style={styles.filterRow}>
          {(['today', 'week', 'month', 'year'] as const).map((filter) => (
            <TouchableOpacity
              key={filter}
              onPress={() => setSelectedFilter(filter)}
              activeOpacity={0.6}
              style={[
                styles.filterButton,
                selectedFilter === filter 
                  ? { backgroundColor: colors.primary } 
                  : { backgroundColor: colors.border },
                { borderRadius: borderRadius.lg }
              ]}
            >
              <Text
                style={[
                  styles.filterButtonText,
                  selectedFilter === filter 
                    ? { color: '#fff' } 
                    : { color: colors.text }
                ]}
              >
                {filter === 'today' ? 'Bugün' : filter === 'week' ? 'Bu Hafta' : filter === 'month' ? 'Bu Ay' : 'Bu Yıl'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Attendance History */}
      <View style={[styles.historyContainer, { paddingHorizontal: spacing.lg }]}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Geçmiş Kayıtlar</Text>
        <Card shadow="md">
          {isLoading ? (
            <View style={styles.loadingContainer}>
              <Text style={[styles.loadingText, { color: colors.textSecondary }]}>Yükleniyor...</Text>
            </View>
          ) : attendanceData?.history?.length > 0 ? (
            attendanceData.history.map((record: any, index: number) => (
              <View
                key={index}
                style={[
                  styles.historyRow,
                  index < attendanceData.history.length - 1 ? [styles.historyRowBorder, { borderBottomColor: colors.border }] : null
                ]}
              >
                <View style={styles.historyRowContent}>
                  <View style={styles.historyInfo}>
                    <Text style={[styles.historyDate, { color: colors.text }]}>
                      {formatDate(record.date || record.Date || record.attendance_date || '-', 'dd MMMM yyyy')}
                    </Text>
                    <View style={styles.historyTimes}>
                      <MaterialIcons name="login" size={16} color={colors.success} />
                      <Text style={[styles.historyTime, { color: colors.textSecondary }]}>
                        {formatTime(record.checkIn || record.CheckIn || record.check_in || record.entry_time || '-')}
                      </Text>
                      <MaterialIcons name="logout" size={16} color={colors.error} style={styles.logoutIcon} />
                      <Text style={[styles.historyTime, { color: colors.textSecondary }]}>
                        {(record.checkOut || record.CheckOut || record.check_out || record.exit_time) ? formatTime(record.checkOut || record.CheckOut || record.check_out || record.exit_time) : '--:--'}
                      </Text>
                    </View>
                  </View>
                  <View style={styles.historyRight}>
                    <Text style={[styles.historyHours, { color: colors.text }]}>{record.totalHours || record.TotalHours || record.total_hours || record.work_hours || '-'}</Text>
                    <Chip
                      label={record.status || record.Status || record.attendance_status || '-'}
                      color={(record.status || record.Status || record.attendance_status) === 'Present' ? 'success' : 'warning'}
                      size="small"
                    />
                  </View>
                </View>
              </View>
            ))
          ) : (
            <View style={styles.emptyContainer}>
              <MaterialIcons name="history" size={48} color={colors.border} />
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>Kayıt bulunamadı</Text>
            </View>
          )}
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
  quickActionsContainer: {
    marginTop: -16,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
  },
  button: {
    flex: 1,
  },
  qrButton: {
    marginTop: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  qrButtonText: {
    marginLeft: 8,
    fontWeight: '600',
  },
  locationRow: {
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  locationText: {
    marginLeft: 4,
    fontSize: 14,
  },
  statusContainer: {
    marginTop: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  statusItem: {
    flex: 1,
  },
  statusLabel: {
    fontSize: 14,
  },
  statusValue: {
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 4,
  },
  statusValuePrimary: {},
  statusItemCenter: {
    alignItems: 'center',
  },
  statusItemEnd: {
    alignItems: 'flex-end',
  },
  divider: {
    height: 1,
    marginVertical: 12,
  },
  statusDetailsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  chip: {
    marginTop: 4,
  },
  statusValueSmall: {
    fontWeight: '600',
    marginTop: 4,
  },
  filterContainer: {
    marginTop: 24,
  },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
  },
  filterButton: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  filterButtonText: {
    textAlign: 'center',
    fontWeight: '600',
  },
  historyContainer: {
    marginTop: 16,
    marginBottom: 24,
  },
  loadingContainer: {
    paddingVertical: 32,
    alignItems: 'center',
  },
  loadingText: {},
  historyRow: {
    paddingVertical: 12,
  },
  historyRowBorder: {
    borderBottomWidth: 1,
  },
  historyRowContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  historyInfo: {
    flex: 1,
  },
  historyDate: {
    fontWeight: '600',
  },
  historyTimes: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  historyTime: {
    marginLeft: 4,
    fontSize: 14,
  },
  logoutIcon: {
    marginLeft: 12,
  },
  historyRight: {
    alignItems: 'flex-end',
  },
  historyHours: {
    fontWeight: '600',
  },
  emptyContainer: {
    paddingVertical: 32,
    alignItems: 'center',
  },
  emptyText: {
    marginTop: 8,
  },
});
