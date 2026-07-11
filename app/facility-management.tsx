import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { MaterialIcons } from '@expo/vector-icons';
import { Card, Button, Input } from '@/components/ui';
import { api } from '@/services/api';

export default function FacilityManagementScreen() {
  const queryClient = useQueryClient();
  
  const [showForm, setShowForm] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [selectedFacility, setSelectedFacility] = useState<any>(null);
  const [formData, setFormData] = useState({
    name: '',
    type: '',
    capacity: '',
    location: '',
    status: 'active',
    manager: '',
  });

  const { data: facilities, isLoading } = useQuery({
    queryKey: ['facilities'],
    queryFn: () => api.get('/api/facilities'),
  });

  const createMutation = useMutation({
    mutationFn: (data: any) => api.post('/api/facilities', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['facilities'] });
      setShowForm(false);
      resetForm();
      Alert.alert('Başarılı', 'Tesis eklendi');
    },
    onError: (error: any) => {
      Alert.alert('Hata', error.message || 'Tesis eklenemedi');
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => 
      api.put(`/api/facilities/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['facilities'] });
      setShowForm(false);
      setEditMode(false);
      setSelectedFacility(null);
      resetForm();
      Alert.alert('Başarılı', 'Tesis güncellendi');
    },
    onError: (error: any) => {
      Alert.alert('Hata', error.message || 'Tesis güncellenemedi');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/api/facilities/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['facilities'] });
      Alert.alert('Başarılı', 'Tesis silindi');
    },
    onError: (error: any) => {
      Alert.alert('Hata', error.message || 'Tesis silinemedi');
    },
  });

  const resetForm = () => {
    setFormData({
      name: '',
      type: '',
      capacity: '',
      location: '',
      status: 'active',
      manager: '',
    });
  };

  const handleSubmit = () => {
    if (!formData.name || !formData.type) {
      Alert.alert('Hata', 'Lütfen gerekli alanları doldurun');
      return;
    }

    if (editMode && selectedFacility) {
      updateMutation.mutate({ id: selectedFacility.ID, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleEdit = (facility: any) => {
    setSelectedFacility(facility);
    setEditMode(true);
    setFormData({
      name: facility.Name,
      type: facility.Type,
      capacity: facility.Capacity,
      location: facility.Location,
      status: facility.Status,
      manager: facility.Manager,
    });
    setShowForm(true);
  };

  const handleDelete = (facility: any) => {
    Alert.alert(
      'Tesis Sil',
      'Bu tesisi silmek istediğinize emin misiniz?',
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: 'Sil',
          style: 'destructive',
          onPress: () => deleteMutation.mutate(facility.ID),
        },
      ]
    );
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditMode(false);
    setSelectedFacility(null);
    resetForm();
  };

  const getFacilityIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case 'office':
        return 'business';
      case 'meeting':
        return 'meeting-room';
      case 'cafeteria':
        return 'restaurant';
      case 'gym':
        return 'fitness-center';
      case 'parking':
        return 'local-parking';
      default:
        return 'domain';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'active':
        return '#4caf50';
      case 'inactive':
        return '#f44336';
      case 'maintenance':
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
            <Text className="text-white text-xl font-bold">Tesis Yönetimi</Text>
            <Text className="text-white/80 mt-1">Tesis ve bina yönetimi</Text>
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
              {editMode ? 'Tesis Güncelle' : 'Yeni Tesis'}
            </Text>
            <Input
              label="Tesis Adı"
              value={formData.name}
              onChangeText={(text: string) => setFormData({ ...formData, name: text })}
              icon="domain"
              className="mb-3"
            />
            <Input
              label="Tesis Tipi"
              value={formData.type}
              onChangeText={(text: string) => setFormData({ ...formData, type: text })}
              icon="category"
              className="mb-3"
            />
            <Input
              label="Kapasite"
              value={formData.capacity}
              onChangeText={(text: string) => setFormData({ ...formData, capacity: text })}
              icon="people"
              className="mb-3"
            />
            <Input
              label="Konum"
              value={formData.location}
              onChangeText={(text: string) => setFormData({ ...formData, location: text })}
              icon="location-on"
              className="mb-3"
            />
            <Input
              label="Yönetici"
              value={formData.manager}
              onChangeText={(text: string) => setFormData({ ...formData, manager: text })}
              icon="person"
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
          Tesisler ({facilities?.length || 0})
        </Text>

        {isLoading ? (
          <View className="py-8 items-center">
            <Text className="text-gray-600">Yükleniyor...</Text>
          </View>
        ) : facilities?.length > 0 ? (
          facilities.map((facility: any, index: number) => (
            <Card key={facility.ID || index} className="p-4 mb-3">
              <View className="flex-row items-center justify-between">
                <View className="flex-row items-center flex-1">
                  <View className="w-10 h-10 bg-indigo-100 rounded-full items-center justify-center">
                    <MaterialIcons
                      name={getFacilityIcon(facility.Type)}
                      size={20}
                      color="#3f51b5"
                    />
                  </View>
                  <View className="ml-3 flex-1">
                    <Text className="font-semibold text-gray-900">{facility.Name}</Text>
                    <Text className="text-sm text-gray-600">{facility.Type}</Text>
                    <View className="flex-row items-center mt-1">
                      <MaterialIcons name="people" size={14} color="#9e9e9e" />
                      <Text className="text-xs text-gray-500 ml-1">
                        Kapasite: {facility.Capacity}
                      </Text>
                    </View>
                    {facility.Location && (
                      <View className="flex-row items-center mt-1">
                        <MaterialIcons name="location-on" size={14} color="#9e9e9e" />
                        <Text className="text-xs text-gray-500 ml-1">{facility.Location}</Text>
                      </View>
                    )}
                  </View>
                </View>
                <View className="flex-row items-center gap-2">
                  <View
                    className="px-2 py-1 rounded-full"
                    style={{ backgroundColor: `${getStatusColor(facility.Status)}20` }}
                  >
                    <Text
                      className="text-xs font-medium"
                      style={{ color: getStatusColor(facility.Status) }}
                    >
                      {facility.Status}
                    </Text>
                  </View>
                  <TouchableOpacity onPress={() => handleEdit(facility)}>
                    <MaterialIcons name="edit" size={20} color="#2196f3" />
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => handleDelete(facility)}>
                    <MaterialIcons name="delete" size={20} color="#f44336" />
                  </TouchableOpacity>
                </View>
              </View>
            </Card>
          ))
        ) : (
          <View className="py-12 items-center">
            <MaterialIcons name="domain" size={64} color="#d1d5db" />
            <Text className="text-gray-500 mt-4 text-lg">Tesis bulunamadı</Text>
            <Text className="text-gray-400 mt-2">Yeni tesis eklemek için + butonuna tıklayın</Text>
          </View>
        )}
      </View>
    </ScrollView>
  );
}
