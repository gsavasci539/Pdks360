import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { MaterialIcons } from '@expo/vector-icons';
import { Card, Button, Input } from '@/components/ui';
import { api } from '@/services/api';

export default function DeviceManagementScreen() {
  const queryClient = useQueryClient();
  
  const [showForm, setShowForm] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [selectedDevice, setSelectedDevice] = useState<any>(null);
  const [formData, setFormData] = useState({
    name: '',
    type: '',
    serialNumber: '',
    location: '',
    status: 'active',
    lastMaintenance: '',
  });

  const { data: devices, isLoading } = useQuery({
    queryKey: ['devices'],
    queryFn: () => api.get('/api/devices'),
  });

  const createMutation = useMutation({
    mutationFn: (data: any) => api.post('/api/devices', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['devices'] });
      setShowForm(false);
      resetForm();
      Alert.alert('Başarılı', 'Cihaz eklendi');
    },
    onError: (error: any) => {
      Alert.alert('Hata', error.message || 'Cihaz eklenemedi');
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => 
      api.put(`/api/devices/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['devices'] });
      setShowForm(false);
      setEditMode(false);
      setSelectedDevice(null);
      resetForm();
      Alert.alert('Başarılı', 'Cihaz güncellendi');
    },
    onError: (error: any) => {
      Alert.alert('Hata', error.message || 'Cihaz güncellenemedi');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/api/devices/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['devices'] });
      Alert.alert('Başarılı', 'Cihaz silindi');
    },
    onError: (error: any) => {
      Alert.alert('Hata', error.message || 'Cihaz silinemedi');
    },
  });

  const resetForm = () => {
    setFormData({
      name: '',
      type: '',
      serialNumber: '',
      location: '',
      status: 'active',
      lastMaintenance: '',
    });
  };

  const handleSubmit = () => {
    if (!formData.name || !formData.type || !formData.serialNumber) {
      Alert.alert('Hata', 'Lütfen gerekli alanları doldurun');
      return;
    }

    if (editMode && selectedDevice) {
      updateMutation.mutate({ id: selectedDevice.ID, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleEdit = (device: any) => {
    setSelectedDevice(device);
    setEditMode(true);
    setFormData({
      name: device.Name,
      type: device.Type,
      serialNumber: device.SerialNumber,
      location: device.Location,
      status: device.Status,
      lastMaintenance: device.LastMaintenance,
    });
    setShowForm(true);
  };

  const handleDelete = (device: any) => {
    Alert.alert(
      'Cihaz Sil',
      'Bu cihazı silmek istediğinize emin misiniz?',
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: 'Sil',
          style: 'destructive',
          onPress: () => deleteMutation.mutate(device.ID),
        },
      ]
    );
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditMode(false);
    setSelectedDevice(null);
    resetForm();
  };

  const getDeviceIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case 'rfid':
        return 'nfc';
      case 'kiosk':
        return 'touch-app';
      case 'camera':
        return 'videocam';
      case 'printer':
        return 'print';
      default:
        return 'devices';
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
            <Text className="text-white text-xl font-bold">Cihaz Yönetimi</Text>
            <Text className="text-white/80 mt-1">Sistem cihazları</Text>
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
              {editMode ? 'Cihaz Güncelle' : 'Yeni Cihaz'}
            </Text>
            <Input
              label="Cihaz Adı"
              value={formData.name}
              onChangeText={(text: string) => setFormData({ ...formData, name: text })}
              icon="devices"
              className="mb-3"
            />
            <Input
              label="Cihaz Tipi"
              value={formData.type}
              onChangeText={(text: string) => setFormData({ ...formData, type: text })}
              icon="category"
              className="mb-3"
            />
            <Input
              label="Seri Numarası"
              value={formData.serialNumber}
              onChangeText={(text: string) => setFormData({ ...formData, serialNumber: text })}
              icon="tag"
              className="mb-3"
            />
            <Input
              label="Konum"
              value={formData.location}
              onChangeText={(text: string) => setFormData({ ...formData, location: text })}
              icon="location-on"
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
          Cihazlar ({devices?.length || 0})
        </Text>

        {isLoading ? (
          <View className="py-8 items-center">
            <Text className="text-gray-600">Yükleniyor...</Text>
          </View>
        ) : devices?.length > 0 ? (
          devices.map((device: any, index: number) => (
            <Card key={device.ID || index} className="p-4 mb-3">
              <View className="flex-row items-center justify-between">
                <View className="flex-row items-center flex-1">
                  <View className="w-10 h-10 bg-blue-100 rounded-full items-center justify-center">
                    <MaterialIcons
                      name={getDeviceIcon(device.Type)}
                      size={20}
                      color="#2196f3"
                    />
                  </View>
                  <View className="ml-3 flex-1">
                    <Text className="font-semibold text-gray-900">{device.Name}</Text>
                    <Text className="text-sm text-gray-600">{device.Type}</Text>
                    <Text className="text-xs text-gray-500 mt-1">
                      {device.SerialNumber} - {device.Location}
                    </Text>
                  </View>
                </View>
                <View className="flex-row items-center gap-2">
                  <View
                    className="px-2 py-1 rounded-full"
                    style={{ backgroundColor: `${getStatusColor(device.Status)}20` }}
                  >
                    <Text
                      className="text-xs font-medium"
                      style={{ color: getStatusColor(device.Status) }}
                    >
                      {device.Status}
                    </Text>
                  </View>
                  <TouchableOpacity onPress={() => handleEdit(device)}>
                    <MaterialIcons name="edit" size={20} color="#2196f3" />
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => handleDelete(device)}>
                    <MaterialIcons name="delete" size={20} color="#f44336" />
                  </TouchableOpacity>
                </View>
              </View>
            </Card>
          ))
        ) : (
          <View className="py-12 items-center">
            <MaterialIcons name="devices" size={64} color="#d1d5db" />
            <Text className="text-gray-500 mt-4 text-lg">Cihaz bulunamadı</Text>
            <Text className="text-gray-400 mt-2">Yeni cihaz eklemek için + butonuna tıklayın</Text>
          </View>
        )}
      </View>
    </ScrollView>
  );
}
