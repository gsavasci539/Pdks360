import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { MaterialIcons } from '@expo/vector-icons';
import { Card, Button, Chip, Input } from '@/components/ui';
import { leaveRequestsAPI, leaveTypesAPI } from '@/services/api';
import { formatDate } from '@/utils/helpers';
import { useAuth } from '@/store/authStore';

export default function LeaveScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  
  const [showRequestForm, setShowRequestForm] = useState(false);
  const [formData, setFormData] = useState({
    leaveType: '',
    startDate: '',
    endDate: '',
    reason: '',
  });
  const [selectedTab, setSelectedTab] = useState<'pending' | 'approved' | 'rejected'>('pending');

  const { data: leaveRequests, isLoading } = useQuery({
    queryKey: ['leave-requests'],
    queryFn: leaveRequestsAPI.getAll,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });

  const { data: leaveTypes } = useQuery({
    queryKey: ['leave-types'],
    queryFn: leaveTypesAPI.getAll,
    staleTime: 1000 * 60 * 60, // 1 hour
  });

  const requestMutation = useMutation({
    mutationFn: leaveRequestsAPI.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leave-requests'] });
      setShowRequestForm(false);
      setFormData({ leaveType: '', startDate: '', endDate: '', reason: '' });
      Alert.alert('Başarılı', 'İzin talebiniz başarıyla oluşturuldu');
    },
    onError: (error: any) => {
      Alert.alert('Hata', error.message || 'İzin talebi oluşturulamadı');
    },
  });

  const handleSubmitRequest = () => {
    if (!formData.leaveType || !formData.startDate || !formData.endDate) {
      Alert.alert('Eksik Bilgi', 'Lütfen tüm zorunlu alanları doldurunuz');
      return;
    }

    requestMutation.mutate({
      employeeId: user?.id,
      leaveType: formData.leaveType,
      startDate: formData.startDate,
      endDate: formData.endDate,
      reason: formData.reason,
    });
  };

  const filteredRequests = leaveRequests?.filter((request: any) => {
    const status = request.LeaveRequestStatus || request.status || 'Pending';
    return status.toLowerCase() === selectedTab;
  });

  const calculateDays = (startDate: string, endDate: string) => {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
    return diffDays;
  };

  return (
    <ScrollView className="flex-1 bg-gray-50">
      {/* Header */}
      <View className="bg-primary-500 p-6 pb-8">
        <View className="flex-row justify-between items-start">
          <View>
            <Text className="text-white text-xl font-bold">İzin Yönetimi</Text>
            <Text className="text-white/80 mt-1">İzin talepleri ve onaylar</Text>
          </View>
          <TouchableOpacity
            onPress={() => setShowRequestForm(!showRequestForm)}
            className="bg-white/20 p-2 rounded-lg"
          >
            <MaterialIcons name="add" size={24} color="white" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Request Form */}
      {showRequestForm && (
        <View className="px-4 -mt-4">
          <Card className="p-4">
            <Text className="font-bold text-gray-900 mb-3">Yeni İzin Talebi</Text>
            
            <View className="mb-3">
              <Text className="text-sm text-gray-600 mb-1">İzin Türü</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View className="flex-row gap-2">
                  {leaveTypes?.map((type: any) => (
                    <TouchableOpacity
                      key={type.ID}
                      onPress={() => setFormData({ ...formData, leaveType: type.Name })}
                      className={`px-4 py-2 rounded-lg ${
                        formData.leaveType === type.Name ? 'bg-primary-500' : 'bg-gray-200'
                      }`}
                    >
                      <Text
                        className={`font-semibold ${
                          formData.leaveType === type.Name ? 'text-white' : 'text-gray-700'
                        }`}
                      >
                        {type.Name}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </ScrollView>
            </View>

            <Input
              label="Başlangıç Tarihi"
              placeholder="YYYY-MM-DD"
              value={formData.startDate}
              onChangeText={(text) => setFormData({ ...formData, startDate: text })}
              icon="event"
              className="mb-3"
            />

            <Input
              label="Bitiş Tarihi"
              placeholder="YYYY-MM-DD"
              value={formData.endDate}
              onChangeText={(text) => setFormData({ ...formData, endDate: text })}
              icon="event"
              className="mb-3"
            />

            <Input
              label="Açıklama"
              placeholder="İzin nedeni..."
              value={formData.reason}
              onChangeText={(text) => setFormData({ ...formData, reason: text })}
              icon="description"
              multiline
              numberOfLines={3}
              className="mb-3"
            />

            <View className="flex-row gap-3">
              <Button
                title="İptal"
                onPress={() => setShowRequestForm(false)}
                variant="outlined"
                className="flex-1"
              />
              <Button
                title="Talep Oluştur"
                onPress={handleSubmitRequest}
                loading={requestMutation.isPending}
                className="flex-1"
              />
            </View>
          </Card>
        </View>
      )}

      {/* Status Tabs */}
      <View className="px-4 mt-6">
        <View className="flex-row gap-2">
          {(['pending', 'approved', 'rejected'] as const).map((status) => (
            <TouchableOpacity
              key={status}
              onPress={() => setSelectedTab(status)}
              className={`flex-1 py-2 px-4 rounded-lg ${
                selectedTab === status ? 'bg-primary-500' : 'bg-gray-200'
              }`}
            >
              <Text
                className={`text-center font-semibold ${
                  selectedTab === status ? 'text-white' : 'text-gray-700'
                }`}
              >
                {status === 'pending' ? 'Bekleyen' : status === 'approved' ? 'Onaylanan' : 'Reddedilen'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Leave Requests List */}
      <View className="px-4 mt-4 mb-6">
        {isLoading ? (
          <View className="py-8 items-center">
            <Text className="text-gray-600">Yükleniyor...</Text>
          </View>
        ) : filteredRequests?.length > 0 ? (
          filteredRequests.map((request: any, index: number) => (
            <TouchableOpacity
              key={request.RequestID || index}
              onPress={() => router.push(`/leave/${request.RequestID}`)}
              className="mb-3"
            >
              <Card className="p-4">
                <View className="flex-row justify-between items-start mb-3">
                  <View className="flex-1">
                    <Text className="font-bold text-gray-900 text-lg">
                      {request.LeaveType || request.leave_type}
                    </Text>
                    <Text className="text-gray-600 text-sm mt-1">
                      {request.FirstName} {request.LastName}
                    </Text>
                  </View>
                  <Chip
                    label={
                      request.LeaveRequestStatus || request.status || 'Pending'
                    }
                    color={
                      (request.LeaveRequestStatus || request.status || 'Pending').toLowerCase() === 'approved'
                        ? 'success'
                        : (request.LeaveRequestStatus || request.status || 'Pending').toLowerCase() === 'rejected'
                        ? 'error'
                        : 'warning'
                    }
                    size="small"
                  />
                </View>

                <View className="flex-row items-center mb-2">
                  <MaterialIcons name="event" size={16} color="#6b7280" />
                  <Text className="ml-2 text-sm text-gray-600">
                    {formatDate(request.StartDate)} - {formatDate(request.EndDate)}
                  </Text>
                </View>

                <View className="flex-row items-center">
                  <MaterialIcons name="schedule" size={16} color="#6b7280" />
                  <Text className="ml-2 text-sm text-gray-600">
                    {calculateDays(request.StartDate, request.EndDate)} gün
                  </Text>
                </View>

                {request.Reason && (
                  <View className="mt-3 pt-3 border-t border-gray-100">
                    <Text className="text-sm text-gray-600">{request.Reason}</Text>
                  </View>
                )}
              </Card>
            </TouchableOpacity>
          ))
        ) : (
          <View className="py-12 items-center">
            <MaterialIcons name="event-note" size={64} color="#d1d5db" />
            <Text className="text-gray-500 mt-4 text-lg">
              {selectedTab === 'pending' ? 'Bekleyen izin talebi yok' : 
               selectedTab === 'approved' ? 'Onaylanan izin talebi yok' : 
               'Reddedilen izin talebi yok'}
            </Text>
          </View>
        )}
      </View>
    </ScrollView>
  );
}
