import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert, PermissionsAndroid, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { MaterialIcons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import * as SecureStore from 'expo-secure-store';
import { Card, Button, Chip } from '@/components/ui';
import { attendanceAPI } from '@/services/api';
import { formatDate, formatTime } from '@/utils/helpers';
import { useAuth } from '@/store/authStore';

export default function AttendanceScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  
  const [currentLocation, setCurrentLocation] = useState<any>(null);
  const [locationPermission, setLocationPermission] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState<'today' | 'week' | 'month'>('today');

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
      console.error('Location permission error:', err);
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
      console.error('Error getting location:', err);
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
      employeeId: user?.id,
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
      employeeId: user?.id,
    });
  };

  const handleQRScan = () => {
    router.push('/attendance/qr-scan');
  };

  const hasCheckedIn = attendanceData?.today?.checkIn;
  const hasCheckedOut = attendanceData?.today?.checkOut;

  return (
    <ScrollView className="flex-1 bg-gray-50">
      {/* Header */}
      <View className="bg-primary-500 p-6 pb-8">
        <Text className="text-white text-xl font-bold">Devam Kontrolü</Text>
        <Text className="text-white/80 mt-1">
          {formatDate(new Date(), 'DD MMMM YYYY, dddd')}
        </Text>
      </View>

      {/* Quick Actions */}
      <View className="px-4 -mt-4">
        <Card className="p-4">
          <View className="flex-row gap-3">
            <Button
              title="Giriş Yap"
              icon="login"
              onPress={handleCheckIn}
              loading={checkInMutation.isPending}
              disabled={hasCheckedIn}
              className="flex-1"
              style={{
                backgroundColor: hasCheckedIn ? '#d1d5db' : '#4caf50',
              }}
            />
            <Button
              title="Çıkış Yap"
              icon="logout"
              onPress={handleCheckOut}
              loading={checkOutMutation.isPending}
              disabled={!hasCheckedIn || hasCheckedOut}
              className="flex-1"
              style={{
                backgroundColor: !hasCheckedIn || hasCheckedOut ? '#d1d5db' : '#f44336',
              }}
            />
          </View>

          <TouchableOpacity
            onPress={handleQRScan}
            className="mt-3 bg-gray-100 p-4 rounded-lg flex-row items-center justify-center"
          >
            <MaterialIcons name="qr-code-scanner" size={24} color="#2196f3" />
            <Text className="ml-2 font-semibold text-gray-700">QR Kod ile Giriş/Çıkış</Text>
          </TouchableOpacity>

          {currentLocation && (
            <View className="mt-3 flex-row items-center">
              <MaterialIcons name="location-on" size={16} color="#4caf50" />
              <Text className="ml-1 text-sm text-gray-600">
                Konum: {currentLocation.latitude.toFixed(4)}, {currentLocation.longitude.toFixed(4)}
              </Text>
            </View>
          )}
        </Card>
      </View>

      {/* Today's Status */}
      <View className="px-4 mt-6">
        <Text className="text-lg font-bold text-gray-900 mb-3">Bugünün Durumu</Text>
        <Card className="p-4">
          <View className="flex-row justify-between items-center mb-4">
            <View className="flex-1">
              <Text className="text-sm text-gray-600">Giriş Saati</Text>
              <Text className="text-xl font-bold text-gray-900 mt-1">
                {attendanceData?.today?.checkIn ? formatTime(attendanceData.today.checkIn) : '--:--'}
              </Text>
            </View>
            <View className="flex-1 items-center">
              <Text className="text-sm text-gray-600">Çıkış Saati</Text>
              <Text className="text-xl font-bold text-gray-900 mt-1">
                {attendanceData?.today?.checkOut ? formatTime(attendanceData.today.checkOut) : '--:--'}
              </Text>
            </View>
            <View className="flex-1 items-end">
              <Text className="text-sm text-gray-600">Toplam Süre</Text>
              <Text className="text-xl font-bold text-primary-600 mt-1">
                {attendanceData?.today?.totalHours || '0h'}
              </Text>
            </View>
          </View>

          <View className="h-px bg-gray-200 my-3" />

          <View className="flex-row justify-between">
            <View>
              <Text className="text-sm text-gray-600">Durum</Text>
              <Chip
                label={hasCheckedIn ? (hasCheckedOut ? 'Tamamlandı' : 'İçeride') : 'Giriş Yapılmadı'}
                color={hasCheckedIn ? (hasCheckedOut ? 'success' : 'warning') : 'error'}
                className="mt-1"
              />
            </View>
            <View>
              <Text className="text-sm text-gray-600">Gecikme</Text>
              <Text className="font-semibold text-gray-900 mt-1">
                {attendanceData?.today?.isLate ? 'Evet' : 'Hayır'}
              </Text>
            </View>
          </View>
        </Card>
      </View>

      {/* Filter Tabs */}
      <View className="px-4 mt-6">
        <View className="flex-row gap-2">
          {(['today', 'week', 'month'] as const).map((filter) => (
            <TouchableOpacity
              key={filter}
              onPress={() => setSelectedFilter(filter)}
              className={`flex-1 py-2 px-4 rounded-lg ${
                selectedFilter === filter ? 'bg-primary-500' : 'bg-gray-200'
              }`}
            >
              <Text
                className={`text-center font-semibold ${
                  selectedFilter === filter ? 'text-white' : 'text-gray-700'
                }`}
              >
                {filter === 'today' ? 'Bugün' : filter === 'week' ? 'Bu Hafta' : 'Bu Ay'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Attendance History */}
      <View className="px-4 mt-4 mb-6">
        <Text className="text-lg font-bold text-gray-900 mb-3">Geçmiş Kayıtlar</Text>
        <Card className="p-4">
          {isLoading ? (
            <View className="py-8 items-center">
              <Text className="text-gray-600">Yükleniyor...</Text>
            </View>
          ) : attendanceData?.history?.length > 0 ? (
            attendanceData.history.map((record: any, index: number) => (
              <View
                key={index}
                className={`py-3 ${
                  index < attendanceData.history.length - 1 ? 'border-b border-gray-100' : ''
                }`}
              >
                <View className="flex-row justify-between items-start">
                  <View className="flex-1">
                    <Text className="font-semibold text-gray-900">
                      {formatDate(record.date, 'DD MMMM YYYY')}
                    </Text>
                    <View className="flex-row items-center mt-1">
                      <MaterialIcons name="login" size={16} color="#4caf50" />
                      <Text className="ml-1 text-sm text-gray-600">
                        {formatTime(record.checkIn)}
                      </Text>
                      <MaterialIcons name="logout" size={16} color="#f44336" className="ml-3" />
                      <Text className="ml-1 text-sm text-gray-600">
                        {record.checkOut ? formatTime(record.checkOut) : '--:--'}
                      </Text>
                    </View>
                  </View>
                  <View className="text-right">
                    <Text className="font-semibold text-gray-900">{record.totalHours}</Text>
                    <Chip
                      label={record.status}
                      color={record.status === 'Present' ? 'success' : 'warning'}
                      size="small"
                      className="mt-1"
                    />
                  </View>
                </View>
              </View>
            ))
          ) : (
            <View className="py-8 items-center">
              <MaterialIcons name="history" size={48} color="#d1d5db" />
              <Text className="text-gray-500 mt-2">Kayıt bulunamadı</Text>
            </View>
          )}
        </Card>
      </View>
    </ScrollView>
  );
}
