import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { MaterialIcons } from '@expo/vector-icons';
import { Card, Button, Chip } from '@/components/ui';
import { leaveRequestsAPI } from '@/services/api';
import { formatDate } from '@/utils/helpers';

export default function LeaveDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const queryClient = useQueryClient();

  const { data: leaveRequest, isLoading } = useQuery({
    queryKey: ['leave-request', id],
    queryFn: () => leaveRequestsAPI.getById(id as string),
    enabled: !!id,
  });

  const approveMutation = useMutation({
    mutationFn: () => leaveRequestsAPI.approve(id as string),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leave-request', id] });
      queryClient.invalidateQueries({ queryKey: ['leave-requests'] });
      Alert.alert('Başarılı', 'İzin talebi onaylandı');
    },
    onError: (error: any) => {
      Alert.alert('Hata', error.message || 'İzin onaylanamadı');
    },
  });

  const rejectMutation = useMutation({
    mutationFn: (reason: string) => leaveRequestsAPI.reject(id as string, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leave-request', id] });
      queryClient.invalidateQueries({ queryKey: ['leave-requests'] });
      Alert.alert('Başarılı', 'İzin talebi reddedildi');
    },
    onError: (error: any) => {
      Alert.alert('Hata', error.message || 'İzin reddedilemedi');
    },
  });

  const handleApprove = () => {
    Alert.alert(
      'İzin Onayla',
      'Bu izin talebini onaylamak istediğinize emin misiniz?',
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: 'Onayla',
          onPress: () => approveMutation.mutate(),
        },
      ]
    );
  };

  const handleReject = () => {
    Alert.prompt(
      'İzin Reddet',
      'Reddetme nedenini belirtiniz',
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: 'Reddet',
          onPress: (reason) => {
            if (reason) {
              rejectMutation.mutate(reason);
            }
          },
        },
      ],
      'plain-text'
    );
  };

  const calculateDays = (startDate: string, endDate: string) => {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
    return diffDays;
  };

  if (isLoading) {
    return (
      <View className="flex-1 bg-gray-50 justify-center items-center">
        <Text className="text-gray-600">Yükleniyor...</Text>
      </View>
    );
  }

  if (!leaveRequest) {
    return (
      <View className="flex-1 bg-gray-50 justify-center items-center">
        <MaterialIcons name="event-note" size={64} color="#d1d5db" />
        <Text className="text-gray-500 mt-4">İzin talebi bulunamadı</Text>
      </View>
    );
  }

  const status = leaveRequest.LeaveRequestStatus || leaveRequest.status || 'Pending';
  const isPending = status.toLowerCase() === 'pending';

  return (
    <ScrollView className="flex-1 bg-gray-50">
      {/* Header */}
      <View className="bg-primary-500 p-6 pb-8">
        <TouchableOpacity onPress={() => router.back()} className="mb-4">
          <MaterialIcons name="arrow-back" size={24} color="white" />
        </TouchableOpacity>
        <Text className="text-white text-xl font-bold">İzin Detayı</Text>
      </View>

      {/* Status Card */}
      <View className="px-4 -mt-4">
        <Card className="p-4">
          <View className="flex-row justify-between items-center mb-3">
            <Text className="font-bold text-gray-900 text-lg">
              {leaveRequest.LeaveType || leaveRequest.leave_type}
            </Text>
            <Chip
              label={status}
              color={
                status.toLowerCase() === 'approved'
                  ? 'success'
                  : status.toLowerCase() === 'rejected'
                  ? 'error'
                  : 'warning'
              }
            />
          </View>

          <View className="flex-row items-center mb-2">
            <MaterialIcons name="person" size={16} color="#6b7280" />
            <Text className="ml-2 text-gray-600">
              {leaveRequest.FirstName} {leaveRequest.LastName}
            </Text>
          </View>

          <View className="flex-row items-center">
            <MaterialIcons name="business" size={16} color="#6b7280" />
            <Text className="ml-2 text-gray-600">{leaveRequest.Department || '-'}</Text>
          </View>
        </Card>
      </View>

      {/* Leave Details */}
      <View className="px-4 mt-6">
        <Text className="text-lg font-bold text-gray-900 mb-3">İzin Bilgileri</Text>
        <Card className="p-4">
          <View className="flex-row items-center py-3 border-b border-gray-100">
            <View className="w-10 h-10 bg-blue-100 rounded-full items-center justify-center">
              <MaterialIcons name="event" size={20} color="#2196f3" />
            </View>
            <View className="ml-3 flex-1">
              <Text className="text-sm text-gray-600">Başlangıç Tarihi</Text>
              <Text className="font-semibold text-gray-900">
                {formatDate(leaveRequest.StartDate)}
              </Text>
            </View>
          </View>

          <View className="flex-row items-center py-3 border-b border-gray-100">
            <View className="w-10 h-10 bg-red-100 rounded-full items-center justify-center">
              <MaterialIcons name="event" size={20} color="#f44336" />
            </View>
            <View className="ml-3 flex-1">
              <Text className="text-sm text-gray-600">Bitiş Tarihi</Text>
              <Text className="font-semibold text-gray-900">
                {formatDate(leaveRequest.EndDate)}
              </Text>
            </View>
          </View>

          <View className="flex-row items-center py-3 border-b border-gray-100">
            <View className="w-10 h-10 bg-green-100 rounded-full items-center justify-center">
              <MaterialIcons name="schedule" size={20} color="#4caf50" />
            </View>
            <View className="ml-3 flex-1">
              <Text className="text-sm text-gray-600">Toplam Gün</Text>
              <Text className="font-semibold text-gray-900">
                {calculateDays(leaveRequest.StartDate, leaveRequest.EndDate)} gün
              </Text>
            </View>
          </View>

          <View className="flex-row items-center py-3">
            <View className="w-10 h-10 bg-purple-100 rounded-full items-center justify-center">
              <MaterialIcons name="access-time" size={20} color="#9c27b0" />
            </View>
            <View className="ml-3 flex-1">
              <Text className="text-sm text-gray-600">Oluşturulma Tarihi</Text>
              <Text className="font-semibold text-gray-900">
                {formatDate(leaveRequest.CreatedAt)}
              </Text>
            </View>
          </View>
        </Card>
      </View>

      {/* Reason */}
      {leaveRequest.Reason && (
        <View className="px-4 mt-6">
          <Text className="text-lg font-bold text-gray-900 mb-3">İzin Nedeni</Text>
          <Card className="p-4">
            <Text className="text-gray-700">{leaveRequest.Reason}</Text>
          </Card>
        </View>
      )}

      {/* Actions */}
      {isPending && (
        <View className="px-4 mt-6 mb-6">
          <View className="flex-row gap-3">
            <Button
              title="Onayla"
              icon="check"
              onPress={handleApprove}
              loading={approveMutation.isPending}
              className="flex-1"
            />
            <Button
              title="Reddet"
              icon="close"
              color="#f44336"
              variant="outlined"
              onPress={handleReject}
              loading={rejectMutation.isPending}
              className="flex-1"
            />
          </View>
        </View>
      )}
    </ScrollView>
  );
}
