import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { MaterialIcons } from '@expo/vector-icons';
import { Card, Button, Input } from '@/components/ui';
import { api } from '@/services/api';

export default function HealthSafetyScreen() {
  const queryClient = useQueryClient();
  
  const [showForm, setShowForm] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<any>(null);
  const [formData, setFormData] = useState({
    type: '',
    description: '',
    severity: 'low',
    reportedBy: '',
    date: '',
    status: 'open',
  });

  const { data: records, isLoading } = useQuery({
    queryKey: ['health-safety'],
    queryFn: () => api.get('/api/health-safety'),
  });

  const createMutation = useMutation({
    mutationFn: (data: any) => api.post('/api/health-safety', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['health-safety'] });
      setShowForm(false);
      resetForm();
      Alert.alert('Başarılı', 'Kayıt eklendi');
    },
    onError: (error: any) => {
      Alert.alert('Hata', error.message || 'Kayıt eklenemedi');
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => 
      api.put(`/api/health-safety/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['health-safety'] });
      setShowForm(false);
      setEditMode(false);
      setSelectedRecord(null);
      resetForm();
      Alert.alert('Başarılı', 'Kayıt güncellendi');
    },
    onError: (error: any) => {
      Alert.alert('Hata', error.message || 'Kayıt güncellenemedi');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/api/health-safety/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['health-safety'] });
      Alert.alert('Başarılı', 'Kayıt silindi');
    },
    onError: (error: any) => {
      Alert.alert('Hata', error.message || 'Kayıt silinemedi');
    },
  });

  const resetForm = () => {
    setFormData({
      type: '',
      description: '',
      severity: 'low',
      reportedBy: '',
      date: '',
      status: 'open',
    });
  };

  const handleSubmit = () => {
    if (!formData.type || !formData.description) {
      Alert.alert('Hata', 'Lütfen gerekli alanları doldurun');
      return;
    }

    if (editMode && selectedRecord) {
      updateMutation.mutate({ id: selectedRecord.ID, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleEdit = (record: any) => {
    setSelectedRecord(record);
    setEditMode(true);
    setFormData({
      type: record.Type,
      description: record.Description,
      severity: record.Severity,
      reportedBy: record.ReportedBy,
      date: record.Date,
      status: record.Status,
    });
    setShowForm(true);
  };

  const handleDelete = (record: any) => {
    Alert.alert(
      'Kayıt Sil',
      'Bu kaydı silmek istediğinize emin misiniz?',
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: 'Sil',
          style: 'destructive',
          onPress: () => deleteMutation.mutate(record.ID),
        },
      ]
    );
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditMode(false);
    setSelectedRecord(null);
    resetForm();
  };

  const getTypeIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case 'accident':
        return 'warning';
      case 'incident':
        return 'error';
      case 'hazard':
        return 'report-problem';
      case 'inspection':
        return 'fact-check';
      default:
        return 'health-and-safety';
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity.toLowerCase()) {
      case 'low':
        return '#4caf50';
      case 'medium':
        return '#ff9800';
      case 'high':
        return '#f44336';
      case 'critical':
        return '#9c27b0';
      default:
        return '#607d8b';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'open':
        return '#f44336';
      case 'in-progress':
        return '#ff9800';
      case 'resolved':
        return '#4caf50';
      case 'closed':
        return '#607d8b';
      default:
        return '#607d8b';
    }
  };

  return (
    <ScrollView className="flex-1 bg-gray-50">
      <View className="bg-primary-500 p-6 pb-8">
        <View className="flex-row justify-between items-start">
          <View>
            <Text className="text-white text-xl font-bold">Sağlık ve Güvenlik</Text>
            <Text className="text-white/80 mt-1">İş sağlığı ve güvenliği kayıtları</Text>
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
              label="Tür"
              value={formData.type}
              onChangeText={(text: string) => setFormData({ ...formData, type: text })}
              icon="category"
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
              label="Önem Derecesi"
              value={formData.severity}
              onChangeText={(text: string) => setFormData({ ...formData, severity: text })}
              icon="priority-high"
              className="mb-3"
            />
            <Input
              label="Bildiren"
              value={formData.reportedBy}
              onChangeText={(text: string) => setFormData({ ...formData, reportedBy: text })}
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
          Kayıtlar ({records?.length || 0})
        </Text>

        {isLoading ? (
          <View className="py-8 items-center">
            <Text className="text-gray-600">Yükleniyor...</Text>
          </View>
        ) : records?.length > 0 ? (
          records.map((record: any, index: number) => (
            <Card key={record.ID || index} className="p-4 mb-3">
              <View className="flex-row items-center justify-between">
                <View className="flex-row items-center flex-1">
                  <View className="w-10 h-10 bg-red-100 rounded-full items-center justify-center">
                    <MaterialIcons
                      name={getTypeIcon(record.Type)}
                      size={20}
                      color="#f44336"
                    />
                  </View>
                  <View className="ml-3 flex-1">
                    <Text className="font-semibold text-gray-900">{record.Type}</Text>
                    <Text className="text-sm text-gray-600" numberOfLines={1}>
                      {record.Description}
                    </Text>
                    <View className="flex-row items-center mt-1 gap-2">
                      <View
                        className="px-2 py-1 rounded-full"
                        style={{ backgroundColor: `${getSeverityColor(record.Severity)}20` }}
                      >
                        <Text
                          className="text-xs font-medium"
                          style={{ color: getSeverityColor(record.Severity) }}
                        >
                          {record.Severity}
                        </Text>
                      </View>
                      <View
                        className="px-2 py-1 rounded-full"
                        style={{ backgroundColor: `${getStatusColor(record.Status)}20` }}
                      >
                        <Text
                          className="text-xs font-medium"
                          style={{ color: getStatusColor(record.Status) }}
                        >
                          {record.Status}
                        </Text>
                      </View>
                    </View>
                  </View>
                </View>
                <View className="flex-row gap-2">
                  <TouchableOpacity onPress={() => handleEdit(record)}>
                    <MaterialIcons name="edit" size={20} color="#2196f3" />
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => handleDelete(record)}>
                    <MaterialIcons name="delete" size={20} color="#f44336" />
                  </TouchableOpacity>
                </View>
              </View>
            </Card>
          ))
        ) : (
          <View className="py-12 items-center">
            <MaterialIcons name="health-and-safety" size={64} color="#d1d5db" />
            <Text className="text-gray-500 mt-4 text-lg">Kayıt bulunamadı</Text>
            <Text className="text-gray-400 mt-2">Yeni kayıt eklemek için + butonuna tıklayın</Text>
          </View>
        )}
      </View>
    </ScrollView>
  );
}
