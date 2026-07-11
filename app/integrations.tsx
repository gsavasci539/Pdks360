import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { MaterialIcons } from '@expo/vector-icons';
import { Card, Button, Input } from '@/components/ui';
import { api } from '@/services/api';

export default function IntegrationsScreen() {
  const queryClient = useQueryClient();
  
  const [showForm, setShowForm] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [selectedIntegration, setSelectedIntegration] = useState<any>(null);
  const [formData, setFormData] = useState({
    name: '',
    type: '',
    apiKey: '',
    endpoint: '',
    status: 'active',
  });

  const { data: integrations, isLoading } = useQuery({
    queryKey: ['integrations'],
    queryFn: () => api.get('/api/integrations'),
  });

  const createMutation = useMutation({
    mutationFn: (data: any) => api.post('/api/integrations', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['integrations'] });
      setShowForm(false);
      resetForm();
      Alert.alert('Başarılı', 'Entegrasyon eklendi');
    },
    onError: (error: any) => {
      Alert.alert('Hata', error.message || 'Entegrasyon eklenemedi');
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => 
      api.put(`/api/integrations/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['integrations'] });
      setShowForm(false);
      setEditMode(false);
      setSelectedIntegration(null);
      resetForm();
      Alert.alert('Başarılı', 'Entegrasyon güncellendi');
    },
    onError: (error: any) => {
      Alert.alert('Hata', error.message || 'Entegrasyon güncellenemedi');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/api/integrations/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['integrations'] });
      Alert.alert('Başarılı', 'Entegrasyon silindi');
    },
    onError: (error: any) => {
      Alert.alert('Hata', error.message || 'Entegrasyon silinemedi');
    },
  });

  const resetForm = () => {
    setFormData({
      name: '',
      type: '',
      apiKey: '',
      endpoint: '',
      status: 'active',
    });
  };

  const handleSubmit = () => {
    if (!formData.name || !formData.type) {
      Alert.alert('Hata', 'Lütfen gerekli alanları doldurun');
      return;
    }

    if (editMode && selectedIntegration) {
      updateMutation.mutate({ id: selectedIntegration.ID, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleEdit = (integration: any) => {
    setSelectedIntegration(integration);
    setEditMode(true);
    setFormData({
      name: integration.Name,
      type: integration.Type,
      apiKey: integration.ApiKey,
      endpoint: integration.Endpoint,
      status: integration.Status,
    });
    setShowForm(true);
  };

  const handleDelete = (integration: any) => {
    Alert.alert(
      'Entegrasyon Sil',
      'Bu entegrasyonu silmek istediğinize emin misiniz?',
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: 'Sil',
          style: 'destructive',
          onPress: () => deleteMutation.mutate(integration.ID),
        },
      ]
    );
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditMode(false);
    setSelectedIntegration(null);
    resetForm();
  };

  const handleTestConnection = (integration: any) => {
    Alert.alert(
      'Bağlantı Testi',
      `${integration.Name} entegrasyonu için bağlantı testi yapılacak.`,
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: 'Test Et',
          onPress: () => {
            api.post(`/api/integrations/${integration.ID}/test`)
              .then(() => Alert.alert('Başarılı', 'Bağlantı başarılı'))
              .catch(() => Alert.alert('Hata', 'Bağlantı başarısız'));
          },
        },
      ]
    );
  };

  const getTypeIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case 'payment':
        return 'payment';
      case 'notification':
        return 'notifications';
      case 'calendar':
        return 'calendar-today';
      case 'storage':
        return 'cloud';
      case 'api':
        return 'api';
      default:
        return 'extension';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'active':
        return '#4caf50';
      case 'inactive':
        return '#f44336';
      case 'error':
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
            <Text className="text-white text-xl font-bold">Entegrasyonlar</Text>
            <Text className="text-white/80 mt-1">Dış sistem entegrasyonları</Text>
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
              {editMode ? 'Entegrasyon Güncelle' : 'Yeni Entegrasyon'}
            </Text>
            <Input
              label="Entegrasyon Adı"
              value={formData.name}
              onChangeText={(text: string) => setFormData({ ...formData, name: text })}
              icon="label"
              className="mb-3"
            />
            <Input
              label="Entegrasyon Tipi"
              value={formData.type}
              onChangeText={(text: string) => setFormData({ ...formData, type: text })}
              icon="category"
              className="mb-3"
            />
            <Input
              label="API Anahtarı"
              value={formData.apiKey}
              onChangeText={(text: string) => setFormData({ ...formData, apiKey: text })}
              icon="vpn-key"
              className="mb-3"
              secureTextEntry
            />
            <Input
              label="Endpoint"
              value={formData.endpoint}
              onChangeText={(text: string) => setFormData({ ...formData, endpoint: text })}
              icon="link"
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
          Entegrasyonlar ({integrations?.length || 0})
        </Text>

        {isLoading ? (
          <View className="py-8 items-center">
            <Text className="text-gray-600">Yükleniyor...</Text>
          </View>
        ) : integrations?.length > 0 ? (
          integrations.map((integration: any, index: number) => (
            <Card key={integration.ID || index} className="p-4 mb-3">
              <View className="flex-row items-center justify-between">
                <View className="flex-row items-center flex-1">
                  <View className="w-10 h-10 bg-purple-100 rounded-full items-center justify-center">
                    <MaterialIcons
                      name={getTypeIcon(integration.Type)}
                      size={20}
                      color="#9c27b0"
                    />
                  </View>
                  <View className="ml-3 flex-1">
                    <Text className="font-semibold text-gray-900">{integration.Name}</Text>
                    <Text className="text-sm text-gray-600">{integration.Type}</Text>
                    {integration.Endpoint && (
                      <Text className="text-xs text-gray-500 mt-1" numberOfLines={1}>
                        {integration.Endpoint}
                      </Text>
                    )}
                  </View>
                </View>
                <View className="flex-row items-center gap-2">
                  <View
                    className="px-2 py-1 rounded-full"
                    style={{ backgroundColor: `${getStatusColor(integration.Status)}20` }}
                  >
                    <Text
                      className="text-xs font-medium"
                      style={{ color: getStatusColor(integration.Status) }}
                    >
                      {integration.Status}
                    </Text>
                  </View>
                  <TouchableOpacity onPress={() => handleTestConnection(integration)}>
                    <MaterialIcons name="wifi-tethering" size={20} color="#4caf50" />
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => handleEdit(integration)}>
                    <MaterialIcons name="edit" size={20} color="#2196f3" />
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => handleDelete(integration)}>
                    <MaterialIcons name="delete" size={20} color="#f44336" />
                  </TouchableOpacity>
                </View>
              </View>
            </Card>
          ))
        ) : (
          <View className="py-12 items-center">
            <MaterialIcons name="extension" size={64} color="#d1d5db" />
            <Text className="text-gray-500 mt-4 text-lg">Entegrasyon bulunamadı</Text>
            <Text className="text-gray-400 mt-2">Yeni entegrasyon eklemek için + butonuna tıklayın</Text>
          </View>
        )}
      </View>
    </ScrollView>
  );
}
