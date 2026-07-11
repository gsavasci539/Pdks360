import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { MaterialIcons } from '@expo/vector-icons';
import { Card } from '@/components/ui';
import { api } from '@/services/api';

export default function FacilityUsageReportsScreen() {
  const [selectedPeriod, setSelectedPeriod] = useState('week');
  const [selectedFacility, setSelectedFacility] = useState('all');

  const { data: reports, isLoading } = useQuery({
    queryKey: ['facility-reports', selectedPeriod, selectedFacility],
    queryFn: () => api.get(`/api/facility-reports?period=${selectedPeriod}&facility=${selectedFacility}`),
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
    if (percentage >= 80) return '#f44336';
    if (percentage >= 60) return '#ff9800';
    if (percentage >= 40) return '#2196f3';
    return '#4caf50';
  };

  return (
    <ScrollView className="flex-1 bg-gray-50">
      <View className="bg-primary-500 p-6 pb-8">
        <View>
          <Text className="text-white text-xl font-bold">Tesis Kullanım Raporları</Text>
          <Text className="text-white/80 mt-1">Tesis kullanım istatistikleri</Text>
        </View>
      </View>

      <View className="px-4 mt-6 mb-6">
        <View className="flex-row gap-2 mb-4">
          {periods.map((period) => (
            <TouchableOpacity
              key={period.id}
              onPress={() => setSelectedPeriod(period.id)}
              className={`px-4 py-2 rounded-full ${
                selectedPeriod === period.id ? 'bg-primary-500' : 'bg-gray-200'
              }`}
            >
              <Text
                className={`text-sm font-medium ${
                  selectedPeriod === period.id ? 'text-white' : 'text-gray-700'
                }`}
              >
                {period.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <View className="flex-row gap-2 mb-4">
          <TouchableOpacity
            onPress={() => setSelectedFacility('all')}
            className={`px-4 py-2 rounded-full ${
              selectedFacility === 'all' ? 'bg-primary-500' : 'bg-gray-200'
            }`}
          >
            <Text
              className={`text-sm font-medium ${
                selectedFacility === 'all' ? 'text-white' : 'text-gray-700'
              }`}
            >
              Tüm Tesisler
            </Text>
          </TouchableOpacity>
          {facilities?.slice(0, 3).map((facility: any) => (
            <TouchableOpacity
              key={facility.ID}
              onPress={() => setSelectedFacility(facility.ID)}
              className={`px-4 py-2 rounded-full ${
                selectedFacility === facility.ID ? 'bg-primary-500' : 'bg-gray-200'
              }`}
            >
              <Text
                className={`text-sm font-medium ${
                  selectedFacility === facility.ID ? 'text-white' : 'text-gray-700'
                }`}
              >
                {facility.Name}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {isLoading ? (
          <View className="py-8 items-center">
            <Text className="text-gray-600">Yükleniyor...</Text>
          </View>
        ) : reports?.length > 0 ? (
          reports.map((report: any, index: number) => (
            <Card key={report.ID || index} className="p-4 mb-3">
              <View className="flex-row items-center justify-between mb-3">
                <View className="flex-row items-center">
                  <View className="w-10 h-10 bg-indigo-100 rounded-full items-center justify-center">
                    <MaterialIcons name="bar-chart" size={20} color="#3f51b5" />
                  </View>
                  <View className="ml-3">
                    <Text className="font-semibold text-gray-900">{report.FacilityName}</Text>
                    <Text className="text-sm text-gray-600">{report.Period}</Text>
                  </View>
                </View>
                <View
                  className="px-3 py-1 rounded-full"
                  style={{ backgroundColor: `${getUsageColor(report.UsagePercentage)}20` }}
                >
                  <Text
                    className="text-sm font-bold"
                    style={{ color: getUsageColor(report.UsagePercentage) }}
                  >
                    %{report.UsagePercentage}
                  </Text>
                </View>
              </View>

              <View className="bg-gray-200 rounded-full h-2 mb-3">
                <View
                  className="h-2 rounded-full"
                  style={{
                    width: `${report.UsagePercentage}%`,
                    backgroundColor: getUsageColor(report.UsagePercentage),
                  }}
                />
              </View>

              <View className="flex-row justify-between">
                <View className="flex-row items-center">
                  <MaterialIcons name="people" size={16} color="#9e9e9e" />
                  <Text className="text-sm text-gray-600 ml-1">
                    {report.TotalVisits} ziyaret
                  </Text>
                </View>
                <View className="flex-row items-center">
                  <MaterialIcons name="schedule" size={16} color="#9e9e9e" />
                  <Text className="text-sm text-gray-600 ml-1">
                    {report.AverageDuration} dk/ziyaret
                  </Text>
                </View>
                <View className="flex-row items-center">
                  <MaterialIcons name="trending-up" size={16} color="#9e9e9e" />
                  <Text className="text-sm text-gray-600 ml-1">
                    %{report.Change}
                  </Text>
                </View>
              </View>
            </Card>
          ))
        ) : (
          <View className="py-12 items-center">
            <MaterialIcons name="bar-chart" size={64} color="#d1d5db" />
            <Text className="text-gray-500 mt-4 text-lg">Rapor bulunamadı</Text>
            <Text className="text-gray-400 mt-2">Seçilen dönem için veri mevcut değil</Text>
          </View>
        )}
      </View>
    </ScrollView>
  );
}
