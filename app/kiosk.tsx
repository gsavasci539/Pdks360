import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { MaterialIcons } from '@expo/vector-icons';
import { Card, Button, Input } from '@/components/ui';
import { api } from '@/services/api';

export default function KioskScreen() {
  const queryClient = useQueryClient();
  
  const [showForm, setShowForm] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [selectedKiosk, setSelectedKiosk] = useState<any>(null);
  const [formData, setFormData] = useState({
    name: '',
    location: '',
    type: 'attendance',
    status: 'active',
    ipAddress: '',
  });

  const { data: kiosks, isLoading } = useQuery({
    queryKey: ['kiosks'],
    queryFn: () => api.get('/api/kiosks'),
  });

  const createMutation = useMutation({
    mutationFn: (data: any) => api.post('/api/kiosks', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['kiosks'] });
      setShowForm(false);
      resetForm();
      Alert.alert('Başarılı', 'Kiosk eklendi');
    },
    onError: (error: any) => {
      Alert.alert('Hata', error.message || 'Kiosk eklenemedi');
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => 
      api.put(`/api/kiosks/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['kiosks'] });
      setShowForm(false);
      setEditMode(false);
      setSelectedKiosk(null);
      resetForm();
      Alert.alert('Başarılı', 'Kiosk güncellendi');
    },
    onError: (error: any) => {
      Alert.alert('Hata', error.message || 'Kiosk güncellenemedi');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/api/kiosks/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['kiosks'] });
      Alert.alert('Başarılı', 'Kiosk silindi');
    },
    onError: (error: any) => {
      Alert.alert('Hata', error.message || 'Kiosk silinemedi');
    },
  });

  const resetForm = () => {
    setFormData({
      name: '',
      location: '',
      type: 'attendance',
      status: 'active',
      ipAddress: '',
    });
  };

  const handleSubmit = () => {
    if (!formData.name || !formData.location) {
      Alert.alert('Hata', 'Lütfen gerekli alanları doldurun');
      return;
    }

    if (editMode && selectedKiosk) {
      updateMutation.mutate({ id: selectedKiosk.ID, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleEdit = (kiosk: any) => {
    setSelectedKiosk(kiosk);
    setEditMode(true);
    setFormData({
      name: kiosk.Name,
      location: kiosk.Location,
      type: kiosk.Type,
      status: kiosk.Status,
      ipAddress: kiosk.IPAddress,
    });
    setShowForm(true);
  };

  const handleDelete = (kiosk: any) => {
    Alert.alert(
      'Kiosk Sil',
      'Bu kiosku silmek istediğinize emin misiniz?',
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: 'Sil',
          style: 'destructive',
          onPress: () => deleteMutation.mutate(kiosk.ID),
        },
      ]
    );
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditMode(false);
    setSelectedKiosk(null);
    resetForm();
  };

  const handleRestart = (kiosk: any) => {
    Alert.alert(
      'Kiosk Yeniden Başlat',
      `${kiosk.Name} kiosku yeniden başlatılacak.`,
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: 'Başlat',
          onPress: () => {
            api.post(`/api/kiosks/${kiosk.ID}/restart`)
              .then(() => Alert.alert('Başarılı', 'Kiosk yeniden başlatıldı'))
              .catch(() => Alert.alert('Hata', 'İşlem başarısız'));
          },
        },
      ]
    );
  };

  const getTypeIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case 'attendance':
        return 'touch-app';
      case 'visitor':
        return 'person-add';
      case 'cafeteria':
        return 'restaurant';
      default:
        return 'tablet-android';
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
            <Text className="text-white text-xl font-bold">Kiosk Yönetimi</Text>
            <Text className="text-white/80 mt-1">Kiosk terminal yönetimi</Text>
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
              {editMode ? 'Kiosk Güncelle' : 'Yeni Kiosk'}
            </Text>
            <Input
              label="Kiosk Adı"
              value={formData.name}
              onChangeText={(text: string) => setFormData({ ...formData, name: text })}
              icon="tablet-android"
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
              label="Kiosk Tipi"
              value={formData.type}
              onChangeText={(text: string) => setFormData({ ...formData, type: text })}
              icon="category"
              className="mb-3"
            />
            <Input
              label="IP Adresi"
              value={formData.ipAddress}
              onChangeText={(text: string) => setFormData({ ...formData, ipAddress: text })}
              icon="lan"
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
          Kiosk Terminal ({kiosks?.length || 0})
        </Text>

        {isLoading ? (
          <View className="py-8 items-center">
            <Text className="text-gray-600">Yükleniyor...</Text>
          </View>
        ) : kiosks?.length > 0 ? (
          kiosks.map((kiosk: any, index: number) => (
            <Card key={kiosk.ID || index} className="p-4 mb-3">
              <View className="flex-row items-center justify-between">
                <View className="flex-row items-center flex-1">
                  <View className="w-10 h-10 bg-teal-100 rounded-full items-center justify-center">
                    <MaterialIcons
                      name={getTypeIcon(kiosk.Type)}
                      size={20}
                      color="#009688"
                    />
                  </View>
                  <View className="ml-3 flex-1">
                    <Text className="font-semibold text-gray-900">{kiosk.Name}</Text>
                    <Text className="text-sm text-gray-600">{kiosk.Location}</Text>
                    {kiosk.IPAddress && (
                      <View className="flex-row items-center mt-1">
                        <MaterialIcons name="lan" size={14} color="#9e9e9e" />
                        <Text className="text-xs text-gray-500 ml-1">{kiosk.IPAddress}</Text>
                      </View>
                    )}
                  </View>
                </View>
                <View className="flex-row items-center gap-2">
                  <View
                    className="px-2 py-1 rounded-full"
                    style={{ backgroundColor: `${getStatusColor(kiosk.Status)}20` }}
                  >
                    <Text
                      className="text-xs font-medium"
                      style={{ color: getStatusColor(kiosk.Status) }}
                    >
                      {kiosk.Status}
                    </Text>
                  </View>
                  <TouchableOpacity onPress={() => handleRestart(kiosk)}>
                    <MaterialIcons name="refresh" size={20} color="#4caf50" />
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => handleEdit(kiosk)}>
                    <MaterialIcons name="edit" size={20} color="#2196f3" />
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => handleDelete(kiosk)}>
                    <MaterialIcons name="delete" size={20} color="#f44336" />
                  </TouchableOpacity>
                </View>
              </View>
            </Card>
          ))
        ) : (
          <View className="py-12 items-center">
            <MaterialIcons name="tablet-android" size={64} color="#d1d5db" />
            <Text className="text-gray-500 mt-4 text-lg">Kiosk bulunamadı</Text>
            <Text className="text-gray-400 mt-2">Yeni kiosk eklemek için + butonuna tıklayın</Text>
          </View>
        )}
      </View>
    </ScrollView>
  );
}
