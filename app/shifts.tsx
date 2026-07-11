import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { MaterialIcons } from '@expo/vector-icons';
import { Card, Button, Input, Chip } from '@/components/ui';
import { shiftsAPI } from '@/services/api';

export default function ShiftsScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  
  const [showForm, setShowForm] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [selectedShift, setSelectedShift] = useState<any>(null);
  const [formData, setFormData] = useState({
    shift_name: '',
    start_time: '',
    end_time: '',
    description: '',
  });

  const { data: shifts, isLoading } = useQuery({
    queryKey: ['shifts'],
    queryFn: shiftsAPI.getAll,
    staleTime: 1000 * 60 * 10, // 10 minutes
  });

  const createMutation = useMutation({
    mutationFn: shiftsAPI.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['shifts'] });
      setShowForm(false);
      setFormData({ shift_name: '', start_time: '', end_time: '', description: '' });
      Alert.alert('Başarılı', 'Vardiya başarıyla oluşturuldu');
    },
    onError: (error: any) => {
      Alert.alert('Hata', error.message || 'Vardiya oluşturulamadı');
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => shiftsAPI.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['shifts'] });
      setShowForm(false);
      setEditMode(false);
      setSelectedShift(null);
      setFormData({ shift_name: '', start_time: '', end_time: '', description: '' });
      Alert.alert('Başarılı', 'Vardiya başarıyla güncellendi');
    },
    onError: (error: any) => {
      Alert.alert('Hata', error.message || 'Vardiya güncellenemedi');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: shiftsAPI.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['shifts'] });
      Alert.alert('Başarılı', 'Vardiya başarıyla silindi');
    },
    onError: (error: any) => {
      Alert.alert('Hata', error.message || 'Vardiya silinemedi');
    },
  });

  const handleSubmit = () => {
    if (!formData.shift_name || !formData.start_time || !formData.end_time) {
      Alert.alert('Eksik Bilgi', 'Lütfen tüm zorunlu alanları doldurunuz');
      return;
    }

    if (editMode && selectedShift) {
      updateMutation.mutate({ id: selectedShift.ID, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleEdit = (shift: any) => {
    setSelectedShift(shift);
    setEditMode(true);
    setFormData({
      shift_name: shift.ShiftName,
      start_time: shift.StartTime,
      end_time: shift.EndTime,
      description: shift.Description || '',
    });
    setShowForm(true);
  };

  const handleDelete = (shift: any) => {
    Alert.alert(
      'Vardiya Sil',
      'Bu vardiyayı silmek istediğinize emin misiniz?',
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: 'Sil',
          style: 'destructive',
          onPress: () => deleteMutation.mutate(shift.ID),
        },
      ]
    );
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditMode(false);
    setSelectedShift(null);
    setFormData({ shift_name: '', start_time: '', end_time: '', description: '' });
  };

  const calculateDuration = (startTime: string, endTime: string) => {
    const [startHours, startMinutes] = startTime.split(':').map(Number);
    const [endHours, endMinutes] = endTime.split(':').map(Number);
    
    let startTotalMinutes = startHours * 60 + startMinutes;
    let endTotalMinutes = endHours * 60 + endMinutes;
    
    if (endTotalMinutes < startTotalMinutes) {
      endTotalMinutes += 24 * 60; // Next day
    }
    
    const durationMinutes = endTotalMinutes - startTotalMinutes;
    const hours = Math.floor(durationMinutes / 60);
    const minutes = durationMinutes % 60;
    
    return `${hours} saat ${minutes} dakika`;
  };

  return (
    <ScrollView className="flex-1 bg-gray-50">
      {/* Header */}
      <View className="bg-primary-500 p-6 pb-8">
        <View className="flex-row justify-between items-start">
          <View>
            <Text className="text-white text-xl font-bold">Vardiya Yönetimi</Text>
            <Text className="text-white/80 mt-1">Çalışma saatleri tanımları</Text>
          </View>
          <TouchableOpacity
            onPress={() => setShowForm(true)}
            className="bg-white/20 p-2 rounded-lg"
          >
            <MaterialIcons name="add" size={24} color="white" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Shift Form */}
      {showForm && (
        <View className="px-4 -mt-4">
          <Card className="p-4">
            <Text className="font-bold text-gray-900 mb-3">
              {editMode ? 'Vardiya Düzenle' : 'Yeni Vardiya'}
            </Text>
            
            <Input
              label="Vardiya Adı"
              placeholder="Örn: Sabah Vardiyası"
              value={formData.shift_name}
              onChangeText={(text: string) => setFormData({ ...formData, shift_name: text })}
              icon="work"
              className="mb-3"
            />

            <Input
              label="Başlangıç Saati"
              placeholder="09:00"
              value={formData.start_time}
              onChangeText={(text: string) => setFormData({ ...formData, start_time: text })}
              icon="schedule"
              className="mb-3"
            />

            <Input
              label="Bitiş Saati"
              placeholder="18:00"
              value={formData.end_time}
              onChangeText={(text: string) => setFormData({ ...formData, end_time: text })}
              icon="schedule"
              className="mb-3"
            />

            <Input
              label="Açıklama"
              placeholder="Vardiya açıklaması..."
              value={formData.description}
              onChangeText={(text: string) => setFormData({ ...formData, description: text })}
              icon="description"
              multiline
              numberOfLines={3}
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
                title={editMode ? 'Güncelle' : 'Oluştur'}
                onPress={handleSubmit}
                loading={createMutation.isPending || updateMutation.isPending}
                className="flex-1"
              />
            </View>
          </Card>
        </View>
      )}

      {/* Shifts List */}
      <View className="px-4 mt-6 mb-6">
        <Text className="text-lg font-bold text-gray-900 mb-3">
          Vardiyalar ({shifts?.length || 0})
        </Text>
        
        {isLoading ? (
          <View className="py-8 items-center">
            <Text className="text-gray-600">Yükleniyor...</Text>
          </View>
        ) : shifts?.length > 0 ? (
          shifts.map((shift: any, index: number) => (
            <Card key={shift.ID || index} className="p-4 mb-3">
              <View className="flex-row justify-between items-start mb-3">
                <View className="flex-1">
                  <Text className="font-bold text-gray-900 text-lg">{shift.ShiftName}</Text>
                  {shift.Description && (
                    <Text className="text-gray-600 text-sm mt-1">{shift.Description}</Text>
                  )}
                </View>
                <View className="flex-row gap-2">
                  <TouchableOpacity onPress={() => handleEdit(shift)}>
                    <MaterialIcons name="edit" size={20} color="#2196f3" />
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => handleDelete(shift)}>
                    <MaterialIcons name="delete" size={20} color="#f44336" />
                  </TouchableOpacity>
                </View>
              </View>

              <View className="flex-row items-center mb-2">
                <MaterialIcons name="access-time" size={16} color="#4caf50" />
                <Text className="ml-2 text-sm text-gray-600">
                  {shift.StartTime} - {shift.EndTime}
                </Text>
              </View>

              <View className="flex-row items-center">
                <MaterialIcons name="schedule" size={16} color="#ff9800" />
                <Text className="ml-2 text-sm text-gray-600">
                  Süre: {calculateDuration(shift.StartTime, shift.EndTime)}
                </Text>
              </View>
            </Card>
          ))
        ) : (
          <View className="py-12 items-center">
            <MaterialIcons name="work-outline" size={64} color="#d1d5db" />
            <Text className="text-gray-500 mt-4 text-lg">Vardiya bulunamadı</Text>
            <Text className="text-gray-400 mt-2">Yeni vardiya oluşturmak için + butonuna tıklayın</Text>
          </View>
        )}
      </View>
    </ScrollView>
  );
}
