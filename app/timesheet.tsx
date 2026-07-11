import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { MaterialIcons } from '@expo/vector-icons';
import { Card, Button, Input } from '@/components/ui';
import { api } from '@/services/api';

export default function TimesheetScreen() {
  const queryClient = useQueryClient();
  
  const [showForm, setShowForm] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState<any>(null);
  const [filter, setFilter] = useState('week');
  const [formData, setFormData] = useState({
    employeeId: '',
    date: '',
    project: '',
    task: '',
    hours: '',
    description: '',
    status: 'pending',
  });

  const { data: timesheets, isLoading } = useQuery({
    queryKey: ['timesheets', filter],
    queryFn: () => api.get(`/api/timesheets?filter=${filter}`),
  });

  const createMutation = useMutation({
    mutationFn: (data: any) => api.post('/api/timesheets', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['timesheets'] });
      setShowForm(false);
      resetForm();
      Alert.alert('Başarılı', 'Zaman çizelgesi kaydı eklendi');
    },
    onError: (error: any) => {
      Alert.alert('Hata', error.message || 'Kayıt eklenemedi');
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => 
      api.put(`/api/timesheets/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['timesheets'] });
      setShowForm(false);
      setEditMode(false);
      setSelectedEntry(null);
      resetForm();
      Alert.alert('Başarılı', 'Kayıt güncellendi');
    },
    onError: (error: any) => {
      Alert.alert('Hata', error.message || 'Kayıt güncellenemedi');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/api/timesheets/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['timesheets'] });
      Alert.alert('Başarılı', 'Kayıt silindi');
    },
    onError: (error: any) => {
      Alert.alert('Hata', error.message || 'Kayıt silinemedi');
    },
  });

  const submitMutation = useMutation({
    mutationFn: (id: string) => api.put(`/api/timesheets/${id}/submit`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['timesheets'] });
      Alert.alert('Başarılı', 'Kayıt onaya gönderildi');
    },
    onError: (error: any) => {
      Alert.alert('Hata', error.message || 'İşlem başarısız');
    },
  });

  const resetForm = () => {
    setFormData({
      employeeId: '',
      date: '',
      project: '',
      task: '',
      hours: '',
      description: '',
      status: 'pending',
    });
  };

  const handleSubmit = () => {
    if (!formData.employeeId || !formData.date || !formData.hours) {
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
      project: entry.Project,
      task: entry.Task,
      hours: entry.Hours,
      description: entry.Description,
      status: entry.Status,
    });
    setShowForm(true);
  };

  const handleDelete = (entry: any) => {
    Alert.alert(
      'Kayıt Sil',
      'Bu zaman çizelgesi kaydını silmek istediğinize emin misiniz?',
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

  const handleSubmitForApproval = (entry: any) => {
    Alert.alert(
      'Onaya Gönder',
      'Bu kaydı onaya göndermek istediğinize emin misiniz?',
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: 'Gönder',
          onPress: () => submitMutation.mutate(entry.ID),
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

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'approved':
        return '#4caf50';
      case 'rejected':
        return '#f44336';
      case 'pending':
        return '#ff9800';
      case 'submitted':
        return '#2196f3';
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
            <Text className="text-white text-xl font-bold">Zaman Çizelgesi</Text>
            <Text className="text-white/80 mt-1">Çalışma saatleri takibi</Text>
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
              label="Proje"
              value={formData.project}
              onChangeText={(text: string) => setFormData({ ...formData, project: text })}
              icon="folder"
              className="mb-3"
            />
            <Input
              label="Görev"
              value={formData.task}
              onChangeText={(text: string) => setFormData({ ...formData, task: text })}
              icon="task"
              className="mb-3"
            />
            <Input
              label="Saat"
              value={formData.hours}
              onChangeText={(text: string) => setFormData({ ...formData, hours: text })}
              icon="schedule"
              className="mb-3"
              keyboardType="decimal-pad"
            />
            <Input
              label="Açıklama"
              value={formData.description}
              onChangeText={(text: string) => setFormData({ ...formData, description: text })}
              icon="description"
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
        <View className="flex-row gap-2 mb-4">
          {['day', 'week', 'month'].map((period) => (
            <TouchableOpacity
              key={period}
              onPress={() => setFilter(period)}
              className={`px-4 py-2 rounded-full ${
                filter === period ? 'bg-primary-500' : 'bg-gray-200'
              }`}
            >
              <Text
                className={`text-sm font-medium ${
                  filter === period ? 'text-white' : 'text-gray-700'
                }`}
              >
                {period === 'day' ? 'Günlük' : period === 'week' ? 'Haftalık' : 'Aylık'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text className="text-lg font-bold text-gray-900 mb-3">
          Kayıtlar ({timesheets?.length || 0})
        </Text>

        {isLoading ? (
          <View className="py-8 items-center">
            <Text className="text-gray-600">Yükleniyor...</Text>
          </View>
        ) : timesheets?.length > 0 ? (
          timesheets.map((entry: any, index: number) => (
            <Card key={entry.ID || index} className="p-4 mb-3">
              <View className="flex-row items-center justify-between mb-2">
                <View className="flex-row items-center flex-1">
                  <View className="w-10 h-10 bg-teal-100 rounded-full items-center justify-center">
                    <MaterialIcons name="schedule" size={20} color="#009688" />
                  </View>
                  <View className="ml-3 flex-1">
                    <Text className="font-semibold text-gray-900">{entry.EmployeeName || entry.EmployeeId}</Text>
                    <Text className="text-sm text-gray-600">{entry.Project}</Text>
                  </View>
                </View>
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
              </View>

              <View className="bg-gray-50 rounded-lg p-3 mb-2">
                <View className="flex-row justify-between">
                  <View className="flex-row items-center">
                    <MaterialIcons name="calendar-today" size={14} color="#9e9e9e" />
                    <Text className="text-sm text-gray-600 ml-1">{formatDate(entry.Date)}</Text>
                  </View>
                  <View className="flex-row items-center">
                    <MaterialIcons name="access-time" size={14} color="#9e9e9e" />
                    <Text className="text-sm font-semibold text-gray-900 ml-1">{entry.Hours} saat</Text>
                  </View>
                </View>
                {entry.Task && (
                  <View className="flex-row items-center mt-1">
                    <MaterialIcons name="task" size={14} color="#9e9e9e" />
                    <Text className="text-sm text-gray-600 ml-1">{entry.Task}</Text>
                  </View>
                )}
              </View>

              {entry.Description && (
                <Text className="text-sm text-gray-500 mb-2 italic" numberOfLines={2}>
                  "{entry.Description}"
                </Text>
              )}

              <View className="flex-row gap-2">
                {entry.Status === 'pending' && (
                  <Button
                    title="Onaya Gönder"
                    onPress={() => handleSubmitForApproval(entry)}
                    variant="outlined"
                    className="flex-1"
                    loading={submitMutation.isPending}
                  />
                )}
                <TouchableOpacity onPress={() => handleEdit(entry)} className="flex-1">
                  <View className="bg-blue-50 p-2 rounded-lg items-center">
                    <MaterialIcons name="edit" size={20} color="#2196f3" />
                  </View>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => handleDelete(entry)} className="flex-1">
                  <View className="bg-red-50 p-2 rounded-lg items-center">
                    <MaterialIcons name="delete" size={20} color="#f44336" />
                  </View>
                </TouchableOpacity>
              </View>
            </Card>
          ))
        ) : (
          <View className="py-12 items-center">
            <MaterialIcons name="schedule" size={64} color="#d1d5db" />
            <Text className="text-gray-500 mt-4 text-lg">Kayıt bulunamadı</Text>
            <Text className="text-gray-400 mt-2">Yeni kayıt eklemek için + butonuna tıklayın</Text>
          </View>
        )}
      </View>
    </ScrollView>
  );
}
