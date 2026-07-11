import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { MaterialIcons } from '@expo/vector-icons';
import { Card, Button, Input } from '@/components/ui';
import { formatDate } from '@/utils/helpers';
import axios from 'axios';

export default function OfficialHolidaysScreen() {
  const queryClient = useQueryClient();
  
  const [showForm, setShowForm] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [selectedHoliday, setSelectedHoliday] = useState<any>(null);
  const [holidayData, setHolidayData] = useState({
    name: '',
    startDate: '',
    endDate: '',
  });
  const [autoYear, setAutoYear] = useState(new Date().getFullYear());
  const [autoHolidays, setAutoHolidays] = useState<any[]>([]);

  const { data: holidays, isLoading } = useQuery({
    queryKey: ['official-holidays'],
    queryFn: () => axios.get('http://89.252.184.134:5001/official-holidays').then(res => res.data.data || res.data),
  });

  const createMutation = useMutation({
    mutationFn: (data: any) => axios.post('http://89.252.184.134:5001/official-holidays', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['official-holidays'] });
      setShowForm(false);
      setHolidayData({ name: '', startDate: '', endDate: '' });
      Alert.alert('Başarılı', 'Resmi tatil eklendi');
    },
    onError: (error: any) => {
      Alert.alert('Hata', error.response?.data?.error || 'Tatil eklenemedi');
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) =>
      axios.put(`http://89.252.184.134:5001/official-holidays/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['official-holidays'] });
      setShowForm(false);
      setEditMode(false);
      setSelectedHoliday(null);
      setHolidayData({ name: '', startDate: '', endDate: '' });
      Alert.alert('Başarılı', 'Resmi tatil güncellendi');
    },
    onError: (error: any) => {
      Alert.alert('Hata', 'Tatil güncellenemedi');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => axios.delete(`http://89.252.184.134:5001/official-holidays/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['official-holidays'] });
      Alert.alert('Başarılı', 'Resmi tatil silindi');
    },
    onError: (error: any) => {
      Alert.alert('Hata', 'Tatil silinemedi');
    },
  });

  const fetchAutoHolidays = async () => {
    try {
      const response = await axios.get(`http://89.252.184.134:5001/auto-holidays/${autoYear}`);
      setAutoHolidays(response.data || []);
    } catch (error) {
      Alert.alert('Hata', 'Otomatik tatiller alınamadı');
    }
  };

  const handleSubmit = () => {
    if (!holidayData.name || !holidayData.startDate || !holidayData.endDate) {
      Alert.alert('Hata', 'Lütfen tüm alanları doldurun');
      return;
    }

    const start = holidayData.startDate.length === 10 ? holidayData.startDate + 'T09:00' : holidayData.startDate;
    const end = holidayData.endDate.length === 10 ? holidayData.endDate + 'T09:00' : holidayData.endDate;

    if (editMode && selectedHoliday) {
      updateMutation.mutate({
        id: selectedHoliday.id,
        data: { name: holidayData.name, startDate: start, endDate: end },
      });
    } else {
      createMutation.mutate({ name: holidayData.name, startDate: start, endDate: end });
    }
  };

  const handleEdit = (holiday: any) => {
    setSelectedHoliday(holiday);
    setEditMode(true);
    setHolidayData({
      name: holiday.name,
      startDate: holiday.startDate?.split('T')[0] || holiday.startDate,
      endDate: holiday.endDate?.split('T')[0] || holiday.endDate,
    });
    setShowForm(true);
  };

  const handleDelete = (holiday: any) => {
    Alert.alert(
      'Tatil Sil',
      'Bu resmi tatili silmek istediğinize emin misiniz?',
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: 'Sil',
          style: 'destructive',
          onPress: () => deleteMutation.mutate(holiday.id),
        },
      ]
    );
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditMode(false);
    setSelectedHoliday(null);
    setHolidayData({ name: '', startDate: '', endDate: '' });
  };

  return (
    <ScrollView className="flex-1 bg-gray-50">
      <View className="bg-primary-500 p-6 pb-8">
        <Text className="text-white text-xl font-bold">Resmi Tatiller</Text>
        <Text className="text-white/80 mt-1">Resmi tatil yönetimi</Text>
      </View>

      <View className="px-4 -mt-4">
        <Card className="p-4">
          <View className="flex-row items-center justify-between mb-3">
            <Text className="font-bold text-gray-900">Otomatik Tatiller ({autoYear})</Text>
            <TouchableOpacity
              onPress={fetchAutoHolidays}
              className="bg-blue-100 px-3 py-1 rounded-lg"
            >
              <Text className="text-blue-600 font-semibold">Yenile</Text>
            </TouchableOpacity>
          </View>

          {autoHolidays.length > 0 ? (
            autoHolidays.map((holiday: any, index: number) => (
              <View key={index} className="bg-gray-50 p-3 rounded-lg mb-2">
                <Text className="font-semibold text-gray-900">{holiday.localName}</Text>
                <Text className="text-sm text-gray-600">{formatDate(holiday.date)}</Text>
                {holiday.description && (
                  <Text className="text-xs text-gray-500 mt-1">{holiday.description}</Text>
                )}
              </View>
            ))
          ) : (
            <View className="py-4 items-center">
              <Text className="text-gray-500">Otomatik tatil getirilmek için yıla tıklayın</Text>
            </View>
          )}
        </Card>
      </View>

      <View className="px-4 mt-6">
        <View className="flex-row justify-between items-center mb-3">
          <Text className="text-lg font-bold text-gray-900">Tatil Listesi</Text>
          <TouchableOpacity
            onPress={() => setShowForm(true)}
            className="bg-primary-500 p-2 rounded-lg"
          >
            <MaterialIcons name="add" size={20} color="white" />
          </TouchableOpacity>
        </View>
      </View>

      {showForm && (
        <View className="px-4 mb-3">
          <Card className="p-4">
            <Text className="font-bold text-gray-900 mb-3">
              {editMode ? 'Tatil Güncelle' : 'Yeni Tatil'}
            </Text>
            <Input
              label="Tatil Adı"
              value={holidayData.name}
              onChangeText={(text) => setHolidayData({ ...holidayData, name: text })}
              icon="event"
              className="mb-3"
            />
            <Input
              label="Başlangıç Tarihi"
              value={holidayData.startDate}
              onChangeText={(text) => setHolidayData({ ...holidayData, startDate: text })}
              icon="event"
              className="mb-3"
            />
            <Input
              label="Bitiş Tarihi"
              value={holidayData.endDate}
              onChangeText={(text) => setHolidayData({ ...holidayData, endDate: text })}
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

      <View className="px-4 mb-6">
        {isLoading ? (
          <View className="py-8 items-center">
            <Text className="text-gray-600">Yükleniyor...</Text>
          </View>
        ) : holidays?.length > 0 ? (
          holidays.map((holiday: any, index: number) => (
            <Card key={holiday.id || index} className="p-4 mb-3">
              <View className="flex-row items-center justify-between">
                <View className="flex-row items-center flex-1">
                  <View className="w-10 h-10 bg-red-100 rounded-full items-center justify-center">
                    <MaterialIcons name="event" size={20} color="#f44336" />
                  </View>
                  <View className="ml-3">
                    <Text className="font-semibold text-gray-900">{holiday.name}</Text>
                    <Text className="text-sm text-gray-600">
                      {formatDate(holiday.startDate)} - {formatDate(holiday.endDate)}
                    </Text>
                  </View>
                </View>
                <View className="flex-row gap-2">
                  <TouchableOpacity onPress={() => handleEdit(holiday)}>
                    <MaterialIcons name="edit" size={20} color="#2196f3" />
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => handleDelete(holiday)}>
                    <MaterialIcons name="delete" size={20} color="#f44336" />
                  </TouchableOpacity>
                </View>
              </View>
            </Card>
          ))
        ) : (
          <View className="py-12 items-center">
            <MaterialIcons name="event-note" size={64} color="#d1d5db" />
            <Text className="text-gray-500 mt-4 text-lg">Tatil bulunamadı</Text>
          </View>
        )}
      </View>
    </ScrollView>
  );
}
