import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { MaterialIcons } from '@expo/vector-icons';
import { Card, Button, Input } from '@/components/ui';
import { api } from '@/services/api';

export default function TrainingScreen() {
  const queryClient = useQueryClient();
  
  const [showForm, setShowForm] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [selectedTraining, setSelectedTraining] = useState<any>(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    instructor: '',
    startDate: '',
    endDate: '',
    location: '',
    status: 'upcoming',
    capacity: '',
  });

  const { data: trainings, isLoading } = useQuery({
    queryKey: ['trainings'],
    queryFn: () => api.get('/api/trainings'),
  });

  const createMutation = useMutation({
    mutationFn: (data: any) => api.post('/api/trainings', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['trainings'] });
      setShowForm(false);
      resetForm();
      Alert.alert('Başarılı', 'Eğitim eklendi');
    },
    onError: (error: any) => {
      Alert.alert('Hata', error.message || 'Eğitim eklenemedi');
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => 
      api.put(`/api/trainings/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['trainings'] });
      setShowForm(false);
      setEditMode(false);
      setSelectedTraining(null);
      resetForm();
      Alert.alert('Başarılı', 'Eğitim güncellendi');
    },
    onError: (error: any) => {
      Alert.alert('Hata', error.message || 'Eğitim güncellenemedi');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/api/trainings/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['trainings'] });
      Alert.alert('Başarılı', 'Eğitim silindi');
    },
    onError: (error: any) => {
      Alert.alert('Hata', error.message || 'Eğitim silinemedi');
    },
  });

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      instructor: '',
      startDate: '',
      endDate: '',
      location: '',
      status: 'upcoming',
      capacity: '',
    });
  };

  const handleSubmit = () => {
    if (!formData.title || !formData.instructor || !formData.startDate) {
      Alert.alert('Hata', 'Lütfen gerekli alanları doldurun');
      return;
    }

    if (editMode && selectedTraining) {
      updateMutation.mutate({ id: selectedTraining.ID, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleEdit = (training: any) => {
    setSelectedTraining(training);
    setEditMode(true);
    setFormData({
      title: training.Title,
      description: training.Description,
      instructor: training.Instructor,
      startDate: training.StartDate,
      endDate: training.EndDate,
      location: training.Location,
      status: training.Status,
      capacity: training.Capacity,
    });
    setShowForm(true);
  };

  const handleDelete = (training: any) => {
    Alert.alert(
      'Eğitim Sil',
      'Bu eğitimi silmek istediğinize emin misiniz?',
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: 'Sil',
          style: 'destructive',
          onPress: () => deleteMutation.mutate(training.ID),
        },
      ]
    );
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditMode(false);
    setSelectedTraining(null);
    resetForm();
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'upcoming':
        return '#2196f3';
      case 'ongoing':
        return '#ff9800';
      case 'completed':
        return '#4caf50';
      case 'cancelled':
        return '#f44336';
      default:
        return '#607d8b';
    }
  };

  const formatDate = (dateStr: string) => {
    if (!dateStr) return '-';
    const date = new Date(dateStr);
    return date.toLocaleDateString('tr-TR');
  };

  return (
    <ScrollView className="flex-1 bg-gray-50">
      <View className="bg-primary-500 p-6 pb-8">
        <View className="flex-row justify-between items-start">
          <View>
            <Text className="text-white text-xl font-bold">Eğitim Yönetimi</Text>
            <Text className="text-white/80 mt-1">Personel eğitimleri</Text>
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
              {editMode ? 'Eğitim Güncelle' : 'Yeni Eğitim'}
            </Text>
            <Input
              label="Eğitim Başlığı"
              value={formData.title}
              onChangeText={(text: string) => setFormData({ ...formData, title: text })}
              icon="school"
              className="mb-3"
            />
            <Input
              label="Açıklama"
              value={formData.description}
              onChangeText={(text: string) => setFormData({ ...formData, description: text })}
              icon="description"
              className="mb-3"
            />
            <Input
              label="Eğitmen"
              value={formData.instructor}
              onChangeText={(text: string) => setFormData({ ...formData, instructor: text })}
              icon="person"
              className="mb-3"
            />
            <Input
              label="Başlangıç Tarihi"
              value={formData.startDate}
              onChangeText={(text: string) => setFormData({ ...formData, startDate: text })}
              icon="calendar-today"
              className="mb-3"
            />
            <Input
              label="Bitiş Tarihi"
              value={formData.endDate}
              onChangeText={(text: string) => setFormData({ ...formData, endDate: text })}
              icon="event"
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
              label="Kapasite"
              value={formData.capacity}
              onChangeText={(text: string) => setFormData({ ...formData, capacity: text })}
              icon="people"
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
          Eğitimler ({trainings?.length || 0})
        </Text>

        {isLoading ? (
          <View className="py-8 items-center">
            <Text className="text-gray-600">Yükleniyor...</Text>
          </View>
        ) : trainings?.length > 0 ? (
          trainings.map((training: any, index: number) => (
            <Card key={training.ID || index} className="p-4 mb-3">
              <View className="flex-row items-center justify-between mb-2">
                <View className="flex-row items-center flex-1">
                  <View className="w-10 h-10 bg-amber-100 rounded-full items-center justify-center">
                    <MaterialIcons name="school" size={20} color="#ffc107" />
                  </View>
                  <View className="ml-3 flex-1">
                    <Text className="font-semibold text-gray-900">{training.Title}</Text>
                    <Text className="text-sm text-gray-600">{training.Instructor}</Text>
                  </View>
                </View>
                <View
                  className="px-2 py-1 rounded-full"
                  style={{ backgroundColor: `${getStatusColor(training.Status)}20` }}
                >
                  <Text
                    className="text-xs font-medium"
                    style={{ color: getStatusColor(training.Status) }}
                  >
                    {training.Status}
                  </Text>
                </View>
              </View>

              {training.Description && (
                <Text className="text-sm text-gray-600 mb-2" numberOfLines={2}>
                  {training.Description}
                </Text>
              )}

              <View className="bg-gray-50 rounded-lg p-3 mb-2">
                <View className="flex-row items-center mb-1">
                  <MaterialIcons name="calendar-today" size={14} color="#9e9e9e" />
                  <Text className="text-sm text-gray-600 ml-1">
                    {formatDate(training.StartDate)} - {formatDate(training.EndDate)}
                  </Text>
                </View>
                {training.Location && (
                  <View className="flex-row items-center mb-1">
                    <MaterialIcons name="location-on" size={14} color="#9e9e9e" />
                    <Text className="text-sm text-gray-600 ml-1">{training.Location}</Text>
                  </View>
                )}
                {training.Capacity && (
                  <View className="flex-row items-center">
                    <MaterialIcons name="people" size={14} color="#9e9e9e" />
                    <Text className="text-sm text-gray-600 ml-1">Kapasite: {training.Capacity}</Text>
                  </View>
                )}
              </View>

              <View className="flex-row gap-2">
                <TouchableOpacity onPress={() => handleEdit(training)} className="flex-1">
                  <View className="bg-blue-50 p-2 rounded-lg items-center">
                    <MaterialIcons name="edit" size={20} color="#2196f3" />
                  </View>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => handleDelete(training)} className="flex-1">
                  <View className="bg-red-50 p-2 rounded-lg items-center">
                    <MaterialIcons name="delete" size={20} color="#f44336" />
                  </View>
                </TouchableOpacity>
              </View>
            </Card>
          ))
        ) : (
          <View className="py-12 items-center">
            <MaterialIcons name="school" size={64} color="#d1d5db" />
            <Text className="text-gray-500 mt-4 text-lg">Eğitim bulunamadı</Text>
            <Text className="text-gray-400 mt-2">Yeni eğitim eklemek için + butonuna tıklayın</Text>
          </View>
        )}
      </View>
    </ScrollView>
  );
}
