import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { MaterialIcons } from '@expo/vector-icons';
import { Card, Button, Input } from '@/components/ui';
import { api } from '@/services/api';

export default function CafeteriaScreen() {
  const queryClient = useQueryClient();
  
  const [showForm, setShowForm] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState<any>(null);
  const [formData, setFormData] = useState({
    employeeId: '',
    date: '',
    meal: '',
    shuttle: false,
    status: 'pending',
    notes: '',
  });

  const { data: entries, isLoading } = useQuery({
    queryKey: ['cafeteria'],
    queryFn: () => api.get('/api/cafeteria'),
  });

  const createMutation = useMutation({
    mutationFn: (data: any) => api.post('/api/cafeteria', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cafeteria'] });
      setShowForm(false);
      resetForm();
      Alert.alert('Başarılı', 'Yemek kaydı eklendi');
    },
    onError: (error: any) => {
      Alert.alert('Hata', error.message || 'Kayıt eklenemedi');
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => 
      api.put(`/api/cafeteria/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cafeteria'] });
      setShowForm(false);
      setEditMode(false);
      setSelectedEntry(null);
      resetForm();
      Alert.alert('Başarılı', 'Yemek kaydı güncellendi');
    },
    onError: (error: any) => {
      Alert.alert('Hata', error.message || 'Kayıt güncellenemedi');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/api/cafeteria/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cafeteria'] });
      Alert.alert('Başarılı', 'Yemek kaydı silindi');
    },
    onError: (error: any) => {
      Alert.alert('Hata', error.message || 'Kayıt silinemedi');
    },
  });

  const resetForm = () => {
    setFormData({
      employeeId: '',
      date: '',
      meal: '',
      shuttle: false,
      status: 'pending',
      notes: '',
    });
  };

  const handleSubmit = () => {
    if (!formData.employeeId || !formData.date || !formData.meal) {
      Alert.alert('Hata', 'Lütfen gerekli alanları doldurun');
      return;
    }

    if (editMode && selectedEntry) {
      updateMutation.mutate({ id: selectedEntry.ID, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleEdit = (entry: any) => {
    setSelectedEntry(entry);
    setEditMode(true);
    setFormData({
      employeeId: entry.EmployeeId,
      date: entry.Date,
      meal: entry.Meal,
      shuttle: entry.Shuttle,
      status: entry.Status,
      notes: entry.Notes,
    });
    setShowForm(true);
  };

  const handleDelete = (entry: any) => {
    Alert.alert(
      'Kayıt Sil',
      'Bu yemek kaydını silmek istediğinize emin misiniz?',
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: 'Sil',
          style: 'destructive',
          onPress: () => deleteMutation.mutate(entry.ID),
        },
      ]
    );
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditMode(false);
    setSelectedEntry(null);
    resetForm();
  };

  const getMealIcon = (meal: string) => {
    switch (meal.toLowerCase()) {
      case 'kahvaltı':
        return 'free-breakfast';
      case 'öğle':
        return 'restaurant';
      case 'akşam':
        return 'dinner-dining';
      default:
        return 'restaurant-menu';
    }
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
        <View className="flex-row justify-between items-start">
          <View>
            <Text className="text-white text-xl font-bold">Yemekhane</Text>
            <Text className="text-white/80 mt-1">Yemek kayıt yönetimi</Text>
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
              {editMode ? 'Kayıt Güncelle' : 'Yeni Kayıt'}
            </Text>
            <Input
              label="Personel ID"
              value={formData.employeeId}
              onChangeText={(text: string) => setFormData({ ...formData, employeeId: text })}
              icon="person"
              className="mb-3"
            />
            <Input
              label="Tarih"
              value={formData.date}
              onChangeText={(text: string) => setFormData({ ...formData, date: text })}
              icon="calendar-today"
              className="mb-3"
            />
            <Input
              label="Öğün (Kahvaltı/Öğle/Akşam)"
              value={formData.meal}
              onChangeText={(text: string) => setFormData({ ...formData, meal: text })}
              icon="restaurant"
              className="mb-3"
            />
            <Input
              label="Notlar"
              value={formData.notes}
              onChangeText={(text: string) => setFormData({ ...formData, notes: text })}
              icon="note"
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
          Kayıtlar ({entries?.length || 0})
        </Text>

        {isLoading ? (
          <View className="py-8 items-center">
            <Text className="text-gray-600">Yükleniyor...</Text>
          </View>
        ) : entries?.length > 0 ? (
          entries.map((entry: any, index: number) => (
            <Card key={entry.ID || index} className="p-4 mb-3">
              <View className="flex-row items-center justify-between">
                <View className="flex-row items-center flex-1">
                  <View className="w-10 h-10 bg-orange-100 rounded-full items-center justify-center">
                    <MaterialIcons
                      name={getMealIcon(entry.Meal)}
                      size={20}
                      color="#ff9800"
                    />
                  </View>
                  <View className="ml-3 flex-1">
                    <Text className="font-semibold text-gray-900">
                      {entry.EmployeeName || entry.EmployeeId}
                    </Text>
                    <View className="flex-row items-center mt-1">
                      <Text className="text-sm text-gray-600">
                        {entry.Meal} - {formatDate(entry.Date)}
                      </Text>
                      {entry.Shuttle && (
                        <MaterialIcons name="directions-bus" size={16} color="#2196f3" />
                      )}
                    </View>
                  </View>
                </View>
                <View className="flex-row items-center gap-2">
                  <View
                    className="px-2 py-1 rounded-full"
                    style={{ backgroundColor: `${getStatusColor(entry.Status)}20` }}
                  >
                    <Text
                      className="text-xs font-medium"
                      style={{ color: getStatusColor(entry.Status) }}
                    >
                      {entry.Status}
                    </Text>
                  </View>
                  <TouchableOpacity onPress={() => handleEdit(entry)}>
                    <MaterialIcons name="edit" size={20} color="#2196f3" />
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => handleDelete(entry)}>
                    <MaterialIcons name="delete" size={20} color="#f44336" />
                  </TouchableOpacity>
                </View>
              </View>
            </Card>
          ))
        ) : (
          <View className="py-12 items-center">
            <MaterialIcons name="restaurant-menu" size={64} color="#d1d5db" />
            <Text className="text-gray-500 mt-4 text-lg">Kayıt bulunamadı</Text>
            <Text className="text-gray-400 mt-2">Yeni kayıt eklemek için + butonuna tıklayın</Text>
          </View>
        )}
      </View>
    </ScrollView>
  );
}
