import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { MaterialIcons } from '@expo/vector-icons';
import { Card, Button, Input } from '@/components/ui';
import { api } from '@/services/api';

export default function FacilityAccessControlScreen() {
  const queryClient = useQueryClient();
  
  const [showForm, setShowForm] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [selectedAccess, setSelectedAccess] = useState<any>(null);
  const [formData, setFormData] = useState({
    employeeId: '',
    facilityId: '',
    accessLevel: 'basic',
    validFrom: '',
    validUntil: '',
    status: 'active',
  });

  const { data: accessRecords, isLoading } = useQuery({
    queryKey: ['facility-access'],
    queryFn: () => api.get('/api/facility-access'),
  });

  const createMutation = useMutation({
    mutationFn: (data: any) => api.post('/api/facility-access', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['facility-access'] });
      setShowForm(false);
      resetForm();
      Alert.alert('Başarılı', 'Erişim izni eklendi');
    },
    onError: (error: any) => {
      Alert.alert('Hata', error.message || 'İzin eklenemedi');
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => 
      api.put(`/api/facility-access/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['facility-access'] });
      setShowForm(false);
      setEditMode(false);
      setSelectedAccess(null);
      resetForm();
      Alert.alert('Başarılı', 'Erişim izni güncellendi');
    },
    onError: (error: any) => {
      Alert.alert('Hata', error.message || 'İzin güncellenemedi');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/api/facility-access/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['facility-access'] });
      Alert.alert('Başarılı', 'Erişim izni silindi');
    },
    onError: (error: any) => {
      Alert.alert('Hata', error.message || 'İzin silinemedi');
    },
  });

  const resetForm = () => {
    setFormData({
      employeeId: '',
      facilityId: '',
      accessLevel: 'basic',
      validFrom: '',
      validUntil: '',
      status: 'active',
    });
  };

  const handleSubmit = () => {
    if (!formData.employeeId || !formData.facilityId) {
      Alert.alert('Hata', 'Lütfen gerekli alanları doldurun');
      return;
    }

    if (editMode && selectedAccess) {
      updateMutation.mutate({ id: selectedAccess.ID, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleEdit = (access: any) => {
    setSelectedAccess(access);
    setEditMode(true);
    setFormData({
      employeeId: access.EmployeeId,
      facilityId: access.FacilityId,
      accessLevel: access.AccessLevel,
      validFrom: access.ValidFrom,
      validUntil: access.ValidUntil,
      status: access.Status,
    });
    setShowForm(true);
  };

  const handleDelete = (access: any) => {
    Alert.alert(
      'İzin Sil',
      'Bu erişim iznini silmek istediğinize emin misiniz?',
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: 'Sil',
          style: 'destructive',
          onPress: () => deleteMutation.mutate(access.ID),
        },
      ]
    );
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditMode(false);
    setSelectedAccess(null);
    resetForm();
  };

  const getAccessLevelColor = (level: string) => {
    switch (level.toLowerCase()) {
      case 'basic':
        return '#4caf50';
      case 'intermediate':
        return '#2196f3';
      case 'advanced':
        return '#9c27b0';
      case 'admin':
        return '#f44336';
      default:
        return '#607d8b';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'active':
        return '#4caf50';
      case 'inactive':
        return '#f44336';
      case 'expired':
        return '#ff9800';
      default:
        return '#607d8b';
    }
  };

  return (
    <ScrollView className="flex-1 bg-gray-50">
      <View className="bg-primary-500 p-6 pb-8">
        <View className="flex-row justify-between items-start">
          <View>
            <Text className="text-white text-xl font-bold">Tesis Erişim Kontrolü</Text>
            <Text className="text-white/80 mt-1">Erişim izin yönetimi</Text>
          </View>
          <TouchableOpacity
            onPress={() => setShowForm(true)}
            className="bg-white/20 p-2 rounded-lg"
          >
            <MaterialIcons name="add" size={24} color="white" />
          </TouchableOpacity>
        </View>
      </View>

      {showForm && (
        <View className="px-4 -mt-4">
          <Card className="p-4">
            <Text className="font-bold text-gray-900 mb-3">
              {editMode ? 'İzin Güncelle' : 'Yeni İzin'}
            </Text>
            <Input
              label="Personel ID"
              value={formData.employeeId}
              onChangeText={(text: string) => setFormData({ ...formData, employeeId: text })}
              icon="person"
              className="mb-3"
            />
            <Input
              label="Tesis ID"
              value={formData.facilityId}
              onChangeText={(text: string) => setFormData({ ...formData, facilityId: text })}
              icon="business"
              className="mb-3"
            />
            <Input
              label="Erişim Seviyesi"
              value={formData.accessLevel}
              onChangeText={(text: string) => setFormData({ ...formData, accessLevel: text })}
              icon="security"
              className="mb-3"
            />
            <Input
              label="Geçerlilik Başlangıç"
              value={formData.validFrom}
              onChangeText={(text: string) => setFormData({ ...formData, validFrom: text })}
              icon="calendar-today"
              className="mb-3"
            />
            <Input
              label="Geçerlilik Bitiş"
              value={formData.validUntil}
              onChangeText={(text: string) => setFormData({ ...formData, validUntil: text })}
              icon="event"
              className="mb-3"
            />
            <View className="flex-row gap-3">
              <Button
                title="İptal"
                onPress={handleCancel}
                variant="outlined"
                className="flex-1"
              />
              <Button
                title={editMode ? 'Güncelle' : 'Ekle'}
                onPress={handleSubmit}
                loading={createMutation.isPending || updateMutation.isPending}
                className="flex-1"
              />
            </View>
          </Card>
        </View>
      )}

      <View className="px-4 mt-6 mb-6">
        <Text className="text-lg font-bold text-gray-900 mb-3">
          Erişim İzinleri ({accessRecords?.length || 0})
        </Text>

        {isLoading ? (
          <View className="py-8 items-center">
            <Text className="text-gray-600">Yükleniyor...</Text>
          </View>
        ) : accessRecords?.length > 0 ? (
          accessRecords.map((access: any, index: number) => (
            <Card key={access.ID || index} className="p-4 mb-3">
              <View className="flex-row items-center justify-between">
                <View className="flex-row items-center flex-1">
                  <View className="w-10 h-10 bg-green-100 rounded-full items-center justify-center">
                    <MaterialIcons name="security" size={20} color="#4caf50" />
                  </View>
                  <View className="ml-3 flex-1">
                    <Text className="font-semibold text-gray-900">
                      {access.EmployeeName || access.EmployeeId}
                    </Text>
                    <Text className="text-sm text-gray-600">{access.FacilityName}</Text>
                    <View className="flex-row items-center mt-1 gap-2">
                      <View
                        className="px-2 py-1 rounded-full"
                        style={{ backgroundColor: `${getAccessLevelColor(access.AccessLevel)}20` }}
                      >
                        <Text
                          className="text-xs font-medium"
                          style={{ color: getAccessLevelColor(access.AccessLevel) }}
                        >
                          {access.AccessLevel}
                        </Text>
                      </View>
                      <View
                        className="px-2 py-1 rounded-full"
                        style={{ backgroundColor: `${getStatusColor(access.Status)}20` }}
                      >
                        <Text
                          className="text-xs font-medium"
                          style={{ color: getStatusColor(access.Status) }}
                        >
                          {access.Status}
                        </Text>
                      </View>
                    </View>
                  </View>
                </View>
                <View className="flex-row gap-2">
                  <TouchableOpacity onPress={() => handleEdit(access)}>
                    <MaterialIcons name="edit" size={20} color="#2196f3" />
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => handleDelete(access)}>
                    <MaterialIcons name="delete" size={20} color="#f44336" />
                  </TouchableOpacity>
                </View>
              </View>
            </Card>
          ))
        ) : (
          <View className="py-12 items-center">
            <MaterialIcons name="security" size={64} color="#d1d5db" />
            <Text className="text-gray-500 mt-4 text-lg">İzin bulunamadı</Text>
            <Text className="text-gray-400 mt-2">Yeni izin eklemek için + butonuna tıklayın</Text>
          </View>
        )}
      </View>
    </ScrollView>
  );
}
