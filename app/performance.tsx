import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { MaterialIcons } from '@expo/vector-icons';
import { Card } from '@/components/ui';
import { api } from '@/services/api';

export default function PerformanceScreen() {
  const [selectedPeriod, setSelectedPeriod] = useState('month');
  const [selectedDepartment, setSelectedDepartment] = useState('all');

  const { data: performanceData, isLoading } = useQuery({
    queryKey: ['performance', selectedPeriod, selectedDepartment],
    queryFn: () => api.get(`/api/performance?period=${selectedPeriod}&department=${selectedDepartment}`),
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
    if (score >= 90) return '#4caf50';
    if (score >= 75) return '#2196f3';
    if (score >= 60) return '#ff9800';
    return '#f44336';
  };

  const getPerformanceLabel = (score: number) => {
    if (score >= 90) return 'Mükemmel';
    if (score >= 75) return 'İyi';
    if (score >= 60) return 'Orta';
    return 'Geliştirilmeli';
  };

  return (
    <ScrollView className="flex-1 bg-gray-50">
      <View className="bg-primary-500 p-6 pb-8">
        <View>
          <Text className="text-white text-xl font-bold">Performans Değerlendirme</Text>
          <Text className="text-white/80 mt-1">Personel performans analizleri</Text>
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
            onPress={() => setSelectedDepartment('all')}
            className={`px-4 py-2 rounded-full ${
              selectedDepartment === 'all' ? 'bg-primary-500' : 'bg-gray-200'
            }`}
          >
            <Text
              className={`text-sm font-medium ${
                selectedDepartment === 'all' ? 'text-white' : 'text-gray-700'
              }`}
            >
              Tüm Departmanlar
            </Text>
          </TouchableOpacity>
          {departments?.slice(0, 3).map((dept: any) => (
            <TouchableOpacity
              key={dept.ID}
              onPress={() => setSelectedDepartment(dept.ID)}
              className={`px-4 py-2 rounded-full ${
                selectedDepartment === dept.ID ? 'bg-primary-500' : 'bg-gray-200'
              }`}
            >
              <Text
                className={`text-sm font-medium ${
                  selectedDepartment === dept.ID ? 'text-white' : 'text-gray-700'
                }`}
              >
                {dept.DepartmentName}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {isLoading ? (
          <View className="py-8 items-center">
            <Text className="text-gray-600">Yükleniyor...</Text>
          </View>
        ) : performanceData?.length > 0 ? (
          performanceData.map((perf: any, index: number) => (
            <Card key={perf.ID || index} className="p-4 mb-3">
              <View className="flex-row items-center justify-between mb-3">
                <View className="flex-row items-center flex-1">
                  <View className="w-10 h-10 bg-purple-100 rounded-full items-center justify-center">
                    <MaterialIcons name="person" size={20} color="#9c27b0" />
                  </View>
                  <View className="ml-3 flex-1">
                    <Text className="font-semibold text-gray-900">{perf.EmployeeName}</Text>
                    <Text className="text-sm text-gray-600">{perf.Department}</Text>
                  </View>
                </View>
                <View
                  className="px-3 py-1 rounded-full"
                  style={{ backgroundColor: `${getPerformanceColor(perf.Score)}20` }}
                >
                  <Text
                    className="text-lg font-bold"
                    style={{ color: getPerformanceColor(perf.Score) }}
                  >
                    {perf.Score}
                  </Text>
                </View>
              </View>

              <View className="bg-gray-200 rounded-full h-2 mb-3">
                <View
                  className="h-2 rounded-full"
                  style={{
                    width: `${perf.Score}%`,
                    backgroundColor: getPerformanceColor(perf.Score),
                  }}
                />
              </View>

              <View className="flex-row justify-between items-center">
                <Text
                  className="text-sm font-medium"
                  style={{ color: getPerformanceColor(perf.Score) }}
                >
                  {getPerformanceLabel(perf.Score)}
                </Text>
                <View className="flex-row items-center">
                  <MaterialIcons name="trending-up" size={16} color="#9e9e9e" />
                  <Text className="text-sm text-gray-600 ml-1">
                    %{perf.Change}
                  </Text>
                </View>
              </View>

              <View className="mt-3 pt-3 border-t border-gray-200">
                <View className="flex-row justify-between">
                  <View className="flex-row items-center">
                    <MaterialIcons name="schedule" size={14} color="#9e9e9e" />
                    <Text className="text-xs text-gray-600 ml-1">
                      {perf.AttendanceRate}% Katılım
                    </Text>
                  </View>
                  <View className="flex-row items-center">
                    <MaterialIcons name="task-alt" size={14} color="#9e9e9e" />
                    <Text className="text-xs text-gray-600 ml-1">
                      {perf.TaskCompletionRate}% Görev
                    </Text>
                  </View>
                </View>
              </View>
            </Card>
          ))
        ) : (
          <View className="py-12 items-center">
            <MaterialIcons name="assessment" size={64} color="#d1d5db" />
            <Text className="text-gray-500 mt-4 text-lg">Veri bulunamadı</Text>
            <Text className="text-gray-400 mt-2">Seçilen dönem için performans verisi mevcut değil</Text>
          </View>
        )}
      </View>
    </ScrollView>
  );
}
