import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { MaterialIcons } from '@expo/vector-icons';
import { Card, Button, Input } from '@/components/ui';
import { api } from '@/services/api';

export default function MeetingRoomsScreen() {
  const queryClient = useQueryClient();
  
  const [showForm, setShowForm] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState<any>(null);
  const [formData, setFormData] = useState({
    name: '',
    capacity: '',
    floor: '',
    equipment: '',
    status: 'available',
  });

  const { data: rooms, isLoading } = useQuery({
    queryKey: ['meeting-rooms'],
    queryFn: () => api.get('/api/meeting-rooms'),
  });

  const createMutation = useMutation({
    mutationFn: (data: any) => api.post('/api/meeting-rooms', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['meeting-rooms'] });
      setShowForm(false);
      resetForm();
      Alert.alert('Başarılı', 'Toplantı odası eklendi');
    },
    onError: (error: any) => {
      Alert.alert('Hata', error.message || 'Toplantı odası eklenemedi');
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => 
      api.put(`/api/meeting-rooms/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['meeting-rooms'] });
      setShowForm(false);
      setEditMode(false);
      setSelectedRoom(null);
      resetForm();
      Alert.alert('Başarılı', 'Toplantı odası güncellendi');
    },
    onError: (error: any) => {
      Alert.alert('Hata', error.message || 'Toplantı odası güncellenemedi');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/api/meeting-rooms/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['meeting-rooms'] });
      Alert.alert('Başarılı', 'Toplantı odası silindi');
    },
    onError: (error: any) => {
      Alert.alert('Hata', error.message || 'Toplantı odası silinemedi');
    },
  });

  const resetForm = () => {
    setFormData({
      name: '',
      capacity: '',
      floor: '',
      equipment: '',
      status: 'available',
    });
  };

  const handleSubmit = () => {
    if (!formData.name || !formData.capacity) {
      Alert.alert('Hata', 'Lütfen gerekli alanları doldurun');
      return;
    }

    if (editMode && selectedRoom) {
      updateMutation.mutate({ id: selectedRoom.ID, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleEdit = (room: any) => {
    setSelectedRoom(room);
    setEditMode(true);
    setFormData({
      name: room.Name,
      capacity: room.Capacity,
      floor: room.Floor,
      equipment: room.Equipment,
      status: room.Status,
    });
    setShowForm(true);
  };

  const handleDelete = (room: any) => {
    Alert.alert(
      'Oda Sil',
      'Bu toplantı odasını silmek istediğinize emin misiniz?',
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: 'Sil',
          style: 'destructive',
          onPress: () => deleteMutation.mutate(room.ID),
        },
      ]
    );
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditMode(false);
    setSelectedRoom(null);
    resetForm();
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'available':
        return '#4caf50';
      case 'occupied':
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
            <Text className="text-white text-xl font-bold">Toplantı Odaları</Text>
            <Text className="text-white/80 mt-1">Toplantı odası yönetimi</Text>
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
              {editMode ? 'Oda Güncelle' : 'Yeni Oda'}
            </Text>
            <Input
              label="Oda Adı"
              value={formData.name}
              onChangeText={(text: string) => setFormData({ ...formData, name: text })}
              icon="meeting-room"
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
              label="Kat"
              value={formData.floor}
              onChangeText={(text: string) => setFormData({ ...formData, floor: text })}
              icon="layers"
              className="mb-3"
            />
            <Input
              label="Ekipman"
              value={formData.equipment}
              onChangeText={(text: string) => setFormData({ ...formData, equipment: text })}
              icon="devices"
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
          Toplantı Odaları ({rooms?.length || 0})
        </Text>

        {isLoading ? (
          <View className="py-8 items-center">
            <Text className="text-gray-600">Yükleniyor...</Text>
          </View>
        ) : rooms?.length > 0 ? (
          rooms.map((room: any, index: number) => (
            <Card key={room.ID || index} className="p-4 mb-3">
              <View className="flex-row items-center justify-between">
                <View className="flex-row items-center flex-1">
                  <View className="w-10 h-10 bg-indigo-100 rounded-full items-center justify-center">
                    <MaterialIcons name="meeting-room" size={20} color="#3f51b5" />
                  </View>
                  <View className="ml-3 flex-1">
                    <Text className="font-semibold text-gray-900">{room.Name}</Text>
                    <View className="flex-row items-center mt-1">
                      <MaterialIcons name="people" size={14} color="#9e9e9e" />
                      <Text className="text-sm text-gray-600 ml-1">
                        {room.Capacity} kişi
                      </Text>
                    </View>
                    {room.Floor && (
                      <View className="flex-row items-center mt-1">
                        <MaterialIcons name="layers" size={14} color="#9e9e9e" />
                        <Text className="text-xs text-gray-500 ml-1">{room.Floor}. Kat</Text>
                      </View>
                    )}
                    {room.Equipment && (
                      <Text className="text-xs text-gray-500 mt-1" numberOfLines={1}>
                        {room.Equipment}
                      </Text>
                    )}
                  </View>
                </View>
                <View className="flex-row items-center gap-2">
                  <View
                    className="px-2 py-1 rounded-full"
                    style={{ backgroundColor: `${getStatusColor(room.Status)}20` }}
                  >
                    <Text
                      className="text-xs font-medium"
                      style={{ color: getStatusColor(room.Status) }}
                    >
                      {room.Status}
                    </Text>
                  </View>
                  <TouchableOpacity onPress={() => handleEdit(room)}>
                    <MaterialIcons name="edit" size={20} color="#2196f3" />
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => handleDelete(room)}>
                    <MaterialIcons name="delete" size={20} color="#f44336" />
                  </TouchableOpacity>
                </View>
              </View>
            </Card>
          ))
        ) : (
          <View className="py-12 items-center">
            <MaterialIcons name="meeting-room" size={64} color="#d1d5db" />
            <Text className="text-gray-500 mt-4 text-lg">Oda bulunamadı</Text>
            <Text className="text-gray-400 mt-2">Yeni oda eklemek için + butonuna tıklayın</Text>
          </View>
        )}
      </View>
    </ScrollView>
  );
}
