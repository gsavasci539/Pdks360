import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { MaterialIcons } from '@expo/vector-icons';
import { Card, Button, Input, Chip } from '@/components/ui';
import axios from 'axios';

export default function OvertimeScreen() {
  const queryClient = useQueryClient();
  
  const [newRequest, setNewRequest] = useState({
    employee: '',
    date: '',
    hours: '',
  });

  const { data: requests, isLoading } = useQuery({
    queryKey: ['overtime-requests'],
    queryFn: () => axios.get('http://89.252.184.134:5001/api/overtime-requests').then(res => res.data),
  });

  const { data: employees } = useQuery({
    queryKey: ['employees'],
    queryFn: () => axios.get('http://89.252.184.134:5001/employees').then(res => res.data),
  });

  const addMutation = useMutation({
    mutationFn: (data: any) => axios.post('http://89.252.184.134:5001/api/overtime-requests', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['overtime-requests'] });
      setNewRequest({ employee: '', date: '', hours: '' });
      Alert.alert('Başarılı', 'Fazla mesai talebi eklendi');
    },
    onError: (error: any) => {
      Alert.alert('Hata', 'Talep eklenemedi');
    },
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      axios.patch(`http://89.252.184.134:5001/api/overtime-requests/${id}`, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['overtime-requests'] });
    },
  });

  const handleAdd = () => {
    if (!newRequest.employee || !newRequest.date || !newRequest.hours) {
      Alert.alert('Hata', 'Lütfen tüm alanları doldurun');
      return;
    }
    addMutation.mutate({ ...newRequest, hours: Number(newRequest.hours) });
  };

  const handleStatus = (id: string, status: string) => {
    statusMutation.mutate({ id, status });
  };

  return (
    <ScrollView className="flex-1 bg-gray-50">
      <View className="bg-primary-500 p-6 pb-8">
        <Text className="text-white text-xl font-bold">Fazla Mesai</Text>
        <Text className="text-white/80 mt-1">Fazla mesai talepleri ve onay</Text>
      </View>

      <View className="px-4 -mt-4">
        <Card className="p-4">
          <Text className="font-bold text-gray-900 mb-3">Yeni Talep</Text>
          
          <View className="mb-3">
            <Text className="text-sm text-gray-600 mb-1">Çalışan</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View className="flex-row gap-2">
                {employees?.map((emp: any) => (
                  <TouchableOpacity
                    key={emp.ID}
                    onPress={() => setNewRequest({ ...newRequest, employee: String(emp.ID) })}
                    className={`px-4 py-2 rounded-lg ${
                      newRequest.employee === String(emp.ID) ? 'bg-primary-500' : 'bg-gray-200'
                    }`}
                  >
                    <Text
                      className={`font-semibold ${
                        newRequest.employee === String(emp.ID) ? 'text-white' : 'text-gray-700'
                      }`}
                    >
                      {emp.FirstName} {emp.LastName}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
          </View>

          <Input
            label="Tarih"
            value={newRequest.date}
            onChangeText={(text) => setNewRequest({ ...newRequest, date: text })}
            icon="event"
            className="mb-3"
          />

          <Input
            label="Saat"
            value={newRequest.hours}
            onChangeText={(text) => setNewRequest({ ...newRequest, hours: text })}
            icon="schedule"
            keyboardType="numeric"
            className="mb-3"
          />

          <Button
            title="Talep Ekle"
            onPress={handleAdd}
            loading={addMutation.isPending}
            icon="add"
          />
        </Card>
      </View>

      <View className="px-4 mt-6 mb-6">
        <Text className="text-lg font-bold text-gray-900 mb-3">
          Talepler ({requests?.length || 0})
        </Text>

        {isLoading ? (
          <View className="py-8 items-center">
            <Text className="text-gray-600">Yükleniyor...</Text>
          </View>
        ) : requests?.length > 0 ? (
          requests.map((request: any, index: number) => (
            <Card key={request.id || index} className="p-4 mb-3">
              <View className="flex-row items-center justify-between mb-3">
                <View className="flex-1">
                  <Text className="font-semibold text-gray-900">{request.employee}</Text>
                  <Text className="text-sm text-gray-600">{request.date}</Text>
                </View>
                <Chip
                  label={request.status}
                  color={
                    request.status === 'Onaylandı' ? 'success' :
                    request.status === 'Reddedildi' ? 'error' : 'warning'
                  }
                />
              </View>
              <View className="flex-row items-center mb-2">
                <MaterialIcons name="schedule" size={16} color="#6b7280" />
                <Text className="ml-2 text-gray-600">{request.hours} saat</Text>
              </View>
              {request.status === 'Bekliyor' && (
                <View className="flex-row gap-2">
                  <Button
                    title="Onayla"
                    onPress={() => handleStatus(request.id, 'Onaylandı')}
                    color="#4caf50"
                    size="small"
                    className="flex-1"
                  />
                  <Button
                    title="Reddet"
                    onPress={() => handleStatus(request.id, 'Reddedildi')}
                    color="#f44336"
                    size="small"
                    className="flex-1"
                  />
                </View>
              )}
            </Card>
          ))
        ) : (
          <View className="py-12 items-center">
            <MaterialIcons name="schedule" size={64} color="#d1d5db" />
            <Text className="text-gray-500 mt-4 text-lg">Talep bulunamadı</Text>
          </View>
        )}
      </View>
    </ScrollView>
  );
}
