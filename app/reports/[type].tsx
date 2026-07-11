import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { MaterialIcons } from '@expo/vector-icons';
import { Card, Chip } from '@/components/ui';
import { reportsAPI } from '@/services/api';
import { formatDate } from '@/utils/helpers';

export default function ReportsScreen() {
  const router = useRouter();
  const { type } = useLocalSearchParams();
  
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
    <ScrollView className="flex-1 bg-gray-50">
      {/* Header */}
      <View className="bg-primary-500 p-6 pb-8">
        <TouchableOpacity onPress={() => router.back()} className="mb-4">
          <MaterialIcons name="arrow-back" size={24} color="white" />
        </TouchableOpacity>
        <Text className="text-white text-xl font-bold">{currentReport?.name || 'Raporlar'}</Text>
        <Text className="text-white/80 mt-1">Detaylı analiz ve istatistikler</Text>
      </View>

      {/* Period Selection */}
      <View className="px-4 -mt-4">
        <Card className="p-4">
          <Text className="font-bold text-gray-900 mb-3">Rapor Dönemi</Text>
          <View className="flex-row gap-2">
            {(['week', 'month', 'year'] as const).map((period) => (
              <TouchableOpacity
                key={period}
                onPress={() => setSelectedPeriod(period)}
                className={`flex-1 py-2 px-4 rounded-lg ${
                  selectedPeriod === period ? 'bg-primary-500' : 'bg-gray-200'
                }`}
              >
                <Text
                  className={`text-center font-semibold ${
                    selectedPeriod === period ? 'text-white' : 'text-gray-700'
                  }`}
                >
                  {period === 'week' ? 'Bu Hafta' : period === 'month' ? 'Bu Ay' : 'Bu Yıl'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </Card>
      </View>

      {/* Date Range */}
      <View className="px-4 mt-6">
        <Card className="p-4">
          <Text className="font-bold text-gray-900 mb-3">Tarih Aralığı</Text>
          <View className="flex-row gap-3">
            <View className="flex-1">
              <Text className="text-sm text-gray-600 mb-1">Başlangıç</Text>
              <TouchableOpacity className="bg-gray-100 p-3 rounded-lg">
                <Text className="text-gray-900">{startDate || getDefaultStartDate()}</Text>
              </TouchableOpacity>
            </View>
            <View className="flex-1">
              <Text className="text-sm text-gray-600 mb-1">Bitiş</Text>
              <TouchableOpacity className="bg-gray-100 p-3 rounded-lg">
                <Text className="text-gray-900">{endDate || getDefaultEndDate()}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Card>
      </View>

      {/* Export Actions */}
      <View className="px-4 mt-6">
        <View className="flex-row gap-3">
          <TouchableOpacity
            onPress={handleExportExcel}
            className="flex-1 bg-green-500 p-4 rounded-lg flex-row items-center justify-center"
          >
            <MaterialIcons name="table-chart" size={24} color="white" />
            <Text className="ml-2 text-white font-semibold">Excel</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={handleExportPDF}
            className="flex-1 bg-red-500 p-4 rounded-lg flex-row items-center justify-center"
          >
            <MaterialIcons name="picture-as-pdf" size={24} color="white" />
            <Text className="ml-2 text-white font-semibold">PDF</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Report Content */}
      <View className="px-4 mt-6 mb-6">
        {isLoading ? (
          <View className="py-8 items-center">
            <Text className="text-gray-600">Yükleniyor...</Text>
          </View>
        ) : reportData ? (
          <Card className="p-4">
            <Text className="font-bold text-gray-900 mb-3">Rapor Özeti</Text>
            
            {type === 'attendance' && (
              <>
                <View className="flex-row justify-between py-2 border-b border-gray-100">
                  <Text className="text-gray-600">Toplam Gün</Text>
                  <Text className="font-semibold text-gray-900">{reportData.totalDays || 0}</Text>
                </View>
                <View className="flex-row justify-between py-2 border-b border-gray-100">
                  <Text className="text-gray-600">Geldi</Text>
                  <Text className="font-semibold text-green-600">{reportData.present || 0}</Text>
                </View>
                <View className="flex-row justify-between py-2 border-b border-gray-100">
                  <Text className="text-gray-600">Gelmedi</Text>
                  <Text className="font-semibold text-red-600">{reportData.absent || 0}</Text>
                </View>
                <View className="flex-row justify-between py-2 border-b border-gray-100">
                  <Text className="text-gray-600">Gecikti</Text>
                  <Text className="font-semibold text-orange-600">{reportData.late || 0}</Text>
                </View>
                <View className="flex-row justify-between py-2">
                  <Text className="text-gray-600">Toplam Saat</Text>
                  <Text className="font-semibold text-gray-900">{reportData.totalHours || '0h'}</Text>
                </View>
              </>
            )}

            {type === 'leave' && (
              <>
                <View className="flex-row justify-between py-2 border-b border-gray-100">
                  <Text className="text-gray-600">Toplam İzin</Text>
                  <Text className="font-semibold text-gray-900">{reportData.totalLeaves || 0}</Text>
                </View>
                <View className="flex-row justify-between py-2 border-b border-gray-100">
                  <Text className="text-gray-600">Onaylanan</Text>
                  <Text className="font-semibold text-green-600">{reportData.approved || 0}</Text>
                </View>
                <View className="flex-row justify-between py-2 border-b border-gray-100">
                  <Text className="text-gray-600">Bekleyen</Text>
                  <Text className="font-semibold text-orange-600">{reportData.pending || 0}</Text>
                </View>
                <View className="flex-row justify-between py-2">
                  <Text className="text-gray-600">Reddedilen</Text>
                  <Text className="font-semibold text-red-600">{reportData.rejected || 0}</Text>
                </View>
              </>
            )}

            {type === 'overtime' && (
              <>
                <View className="flex-row justify-between py-2 border-b border-gray-100">
                  <Text className="text-gray-600">Toplam Fazla Mesai</Text>
                  <Text className="font-semibold text-gray-900">{reportData.totalOvertime || '0h'}</Text>
                </View>
                <View className="flex-row justify-between py-2 border-b border-gray-100">
                  <Text className="text-gray-600">Fazla Mesai Yapan Kişi</Text>
                  <Text className="font-semibold text-gray-900">{reportData.employeesCount || 0}</Text>
                </View>
                <View className="flex-row justify-between py-2">
                  <Text className="text-gray-600">Ortalama Fazla Mesai</Text>
                  <Text className="font-semibold text-gray-900">{reportData.averageOvertime || '0h'}</Text>
                </View>
              </>
            )}
          </Card>
        ) : (
          <Card className="p-8 items-center">
            <MaterialIcons name="assessment" size={64} color="#d1d5db" />
            <Text className="text-gray-500 mt-4 text-lg">Rapor verisi bulunamadı</Text>
            <Text className="text-gray-400 mt-2">Tarih aralığını seçip raporu oluşturun</Text>
          </Card>
        )}
      </View>
    </ScrollView>
  );
}
