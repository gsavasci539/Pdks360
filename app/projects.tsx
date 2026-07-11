import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { MaterialIcons } from '@expo/vector-icons';
import { Card, Button, Input } from '@/components/ui';
import { api } from '@/services/api';

export default function ProjectsScreen() {
  const queryClient = useQueryClient();
  
  const [showForm, setShowForm] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [selectedProject, setSelectedProject] = useState<any>(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    startDate: '',
    endDate: '',
    status: 'active',
    priority: 'medium',
    assignedTo: '',
  });

  const { data: projects, isLoading } = useQuery({
    queryKey: ['projects'],
    queryFn: () => api.get('/api/projects'),
  });

  const createMutation = useMutation({
    mutationFn: (data: any) => api.post('/api/projects', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      setShowForm(false);
      resetForm();
      Alert.alert('Başarılı', 'Proje eklendi');
    },
    onError: (error: any) => {
      Alert.alert('Hata', error.message || 'Proje eklenemedi');
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => 
      api.put(`/api/projects/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      setShowForm(false);
      setEditMode(false);
      setSelectedProject(null);
      resetForm();
      Alert.alert('Başarılı', 'Proje güncellendi');
    },
    onError: (error: any) => {
      Alert.alert('Hata', error.message || 'Proje güncellenemedi');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/api/projects/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      Alert.alert('Başarılı', 'Proje silindi');
    },
    onError: (error: any) => {
      Alert.alert('Hata', error.message || 'Proje silinemedi');
    },
  });

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      startDate: '',
      endDate: '',
      status: 'active',
      priority: 'medium',
      assignedTo: '',
    });
  };

  const handleSubmit = () => {
    if (!formData.name || !formData.startDate) {
      Alert.alert('Hata', 'Lütfen gerekli alanları doldurun');
      return;
    }

    if (editMode && selectedProject) {
      updateMutation.mutate({ id: selectedProject.ID, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleEdit = (project: any) => {
    setSelectedProject(project);
    setEditMode(true);
    setFormData({
      name: project.Name,
      description: project.Description,
      startDate: project.StartDate,
      endDate: project.EndDate,
      status: project.Status,
      priority: project.Priority,
      assignedTo: project.AssignedTo,
    });
    setShowForm(true);
  };

  const handleDelete = (project: any) => {
    Alert.alert(
      'Proje Sil',
      'Bu projeyi silmek istediğinize emin misiniz?',
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: 'Sil',
          style: 'destructive',
          onPress: () => deleteMutation.mutate(project.ID),
        },
      ]
    );
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditMode(false);
    setSelectedProject(null);
    resetForm();
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'active':
        return '#4caf50';
      case 'completed':
        return '#2196f3';
      case 'on-hold':
        return '#ff9800';
      case 'cancelled':
        return '#f44336';
      default:
        return '#607d8b';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority.toLowerCase()) {
      case 'high':
        return '#f44336';
      case 'medium':
        return '#ff9800';
      case 'low':
        return '#4caf50';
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
            <Text className="text-white text-xl font-bold">Projeler</Text>
            <Text className="text-white/80 mt-1">Proje yönetimi</Text>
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
              {editMode ? 'Proje Güncelle' : 'Yeni Proje'}
            </Text>
            <Input
              label="Proje Adı"
              value={formData.name}
              onChangeText={(text: string) => setFormData({ ...formData, name: text })}
              icon="folder"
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
              label="Atanan Kişi"
              value={formData.assignedTo}
              onChangeText={(text: string) => setFormData({ ...formData, assignedTo: text })}
              icon="person"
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
          Projeler ({projects?.length || 0})
        </Text>

        {isLoading ? (
          <View className="py-8 items-center">
            <Text className="text-gray-600">Yükleniyor...</Text>
          </View>
        ) : projects?.length > 0 ? (
          projects.map((project: any, index: number) => (
            <Card key={project.ID || index} className="p-4 mb-3">
              <View className="flex-row items-center justify-between mb-2">
                <View className="flex-row items-center flex-1">
                  <View className="w-10 h-10 bg-blue-100 rounded-full items-center justify-center">
                    <MaterialIcons name="folder" size={20} color="#2196f3" />
                  </View>
                  <View className="ml-3 flex-1">
                    <Text className="font-semibold text-gray-900">{project.Name}</Text>
                    {project.AssignedTo && (
                      <Text className="text-xs text-gray-500">{project.AssignedTo}</Text>
                    )}
                  </View>
                </View>
                <View className="flex-row items-center gap-2">
                  <View
                    className="px-2 py-1 rounded-full"
                    style={{ backgroundColor: `${getPriorityColor(project.Priority)}20` }}
                  >
                    <Text
                      className="text-xs font-medium"
                      style={{ color: getPriorityColor(project.Priority) }}
                    >
                      {project.Priority}
                    </Text>
                  </View>
                  <View
                    className="px-2 py-1 rounded-full"
                    style={{ backgroundColor: `${getStatusColor(project.Status)}20` }}
                  >
                    <Text
                      className="text-xs font-medium"
                      style={{ color: getStatusColor(project.Status) }}
                    >
                      {project.Status}
                    </Text>
                  </View>
                </View>
              </View>

              {project.Description && (
                <Text className="text-sm text-gray-600 mb-2" numberOfLines={2}>
                  {project.Description}
                </Text>
              )}

              <View className="flex-row items-center justify-between">
                <View className="flex-row items-center">
                  <MaterialIcons name="calendar-today" size={14} color="#9e9e9e" />
                  <Text className="text-xs text-gray-500 ml-1">
                    {formatDate(project.StartDate)} - {formatDate(project.EndDate)}
                  </Text>
                </View>
                <View className="flex-row gap-2">
                  <TouchableOpacity onPress={() => handleEdit(project)}>
                    <MaterialIcons name="edit" size={20} color="#2196f3" />
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => handleDelete(project)}>
                    <MaterialIcons name="delete" size={20} color="#f44336" />
                  </TouchableOpacity>
                </View>
              </View>
            </Card>
          ))
        ) : (
          <View className="py-12 items-center">
            <MaterialIcons name="folder-open" size={64} color="#d1d5db" />
            <Text className="text-gray-500 mt-4 text-lg">Proje bulunamadı</Text>
            <Text className="text-gray-400 mt-2">Yeni proje eklemek için + butonuna tıklayın</Text>
          </View>
        )}
      </View>
    </ScrollView>
  );
}
