import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { MaterialIcons } from '@expo/vector-icons';
import { Card, Button } from '@/components/ui';
import { api } from '@/services/api';

export default function LeaveApprovalScreen() {
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState('pending');

  const { data: requests, isLoading } = useQuery({
    queryKey: ['leave-requests', filter],
    queryFn: () => api.get(`/api/leave-requests?status=${filter}`),
  });

  const approveMutation = useMutation({
    mutationFn: (id: string) => api.put(`/api/leave-requests/${id}/approve`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leave-requests'] });
      Alert.alert('Başarılı', 'İzin onaylandı');
    },
    onError: (error: any) => {
      Alert.alert('Hata', error.message || 'İzin onaylanamadı');
    },
  });

  const rejectMutation = useMutation({
    mutationFn: (id: string) => api.put(`/api/leave-requests/${id}/reject`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leave-requests'] });
      Alert.alert('Başarılı', 'İzin reddedildi');
    },
    onError: (error: any) => {
      Alert.alert('Hata', error.message || 'İzin reddedilemedi');
    },
  });

  const handleApprove = (request: any) => {
    Alert.alert(
      'İzin Onayla',
      `${request.EmployeeName} kullanıcısının izin talebini onaylamak istediğinize emin misiniz?`,
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: 'Onayla',
          onPress: () => approveMutation.mutate(request.ID),
        },
      ]
    );
  };

  const handleReject = (request: any) => {
    Alert.alert(
      'İzin Reddet',
      `${request.EmployeeName} kullanıcısının izin talebini reddetmek istediğinize emin misiniz?`,
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: 'Reddet',
          style: 'destructive',
          onPress: () => rejectMutation.mutate(request.ID),
        },
      ]
    );
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'approved':
        return '#4caf50';
      case 'rejected':
        return '#f44336';
      case 'pending':
        return '#ff9800';
      default:
        return '#607d8b';
    }
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('tr-TR');
  };

  return (
    <ScrollView className="flex-1 bg-gray-50">
      <View className="bg-primary-500 p-6 pb-8">
        <View>
          <Text className="text-white text-xl font-bold">İzin Onay Sistemi</Text>
          <Text className="text-white/80 mt-1">İzin talep onayları</Text>
        </View>
      </View>

      <View className="px-4 mt-6 mb-6">
        <View className="flex-row gap-2 mb-4">
          {['pending', 'approved', 'rejected'].map((status) => (
            <TouchableOpacity
              key={status}
              onPress={() => setFilter(status)}
              className={`px-4 py-2 rounded-full ${
                filter === status ? 'bg-primary-500' : 'bg-gray-200'
              }`}
            >
              <Text
                className={`text-sm font-medium ${
                  filter === status ? 'text-white' : 'text-gray-700'
                }`}
              >
                {status === 'pending' ? 'Bekleyen' : status === 'approved' ? 'Onaylanan' : 'Reddedilen'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text className="text-lg font-bold text-gray-900 mb-3">
          İzin Talepleri ({requests?.length || 0})
        </Text>

        {isLoading ? (
          <View className="py-8 items-center">
            <Text className="text-gray-600">Yükleniyor...</Text>
          </View>
        ) : requests?.length > 0 ? (
          requests.map((request: any, index: number) => (
            <Card key={request.ID || index} className="p-4 mb-3">
              <View className="flex-row items-start justify-between mb-3">
                <View className="flex-row items-center flex-1">
                  <View className="w-10 h-10 bg-blue-100 rounded-full items-center justify-center">
                    <MaterialIcons name="person" size={20} color="#2196f3" />
                  </View>
                  <View className="ml-3 flex-1">
                    <Text className="font-semibold text-gray-900">{request.EmployeeName}</Text>
                    <Text className="text-sm text-gray-600">{request.LeaveType}</Text>
                  </View>
                </View>
                <View
                  className="px-2 py-1 rounded-full"
                  style={{ backgroundColor: `${getStatusColor(request.Status)}20` }}
                >
                  <Text
                    className="text-xs font-medium"
                    style={{ color: getStatusColor(request.Status) }}
                  >
                    {request.Status}
                  </Text>
                </View>
              </View>

              <View className="bg-gray-50 rounded-lg p-3 mb-3">
                <View className="flex-row items-center mb-1">
                  <MaterialIcons name="calendar-today" size={14} color="#9e9e9e" />
                  <Text className="text-sm text-gray-600 ml-2">
                    {formatDate(request.StartDate)} - {formatDate(request.EndDate)}
                  </Text>
                </View>
                <View className="flex-row items-center">
                  <MaterialIcons name="schedule" size={14} color="#9e9e9e" />
                  <Text className="text-sm text-gray-600 ml-2">
                    {request.TotalDays} gün
                  </Text>
                </View>
              </View>

              {request.Reason && (
                <Text className="text-sm text-gray-500 mb-3 italic">
                  "{request.Reason}"
                </Text>
              )}

              {filter === 'pending' && (
                <View className="flex-row gap-2">
                  <Button
                    title="Reddet"
                    onPress={() => handleReject(request)}
                    variant="outlined"
                    className="flex-1"
                    buttonColor="#f44336"
                  />
                  <Button
                    title="Onayla"
                    onPress={() => handleApprove(request)}
                    loading={approveMutation.isPending}
                    className="flex-1"
                  />
                </View>
              )}
            </Card>
          ))
        ) : (
          <View className="py-12 items-center">
            <MaterialIcons name="event-busy" size={64} color="#d1d5db" />
            <Text className="text-gray-500 mt-4 text-lg">Talep bulunamadı</Text>
            <Text className="text-gray-400 mt-2">Seçilen duruma göre talep mevcut değil</Text>
          </View>
        )}
      </View>
    </ScrollView>
  );
}
