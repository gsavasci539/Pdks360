import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { MaterialIcons } from '@expo/vector-icons';
import { Card, Button, Input } from '@/components/ui';
import { api } from '@/services/api';

export default function TasksScreen() {
  const queryClient = useQueryClient();
  
  const [showForm, setShowForm] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [selectedTask, setSelectedTask] = useState<any>(null);
  const [filter, setFilter] = useState('all');
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    assignedTo: '',
    dueDate: '',
    priority: 'medium',
    status: 'pending',
    projectId: '',
  });

  const { data: tasks, isLoading } = useQuery({
    queryKey: ['tasks', filter],
    queryFn: () => api.get(`/api/tasks?filter=${filter}`),
  });

  const createMutation = useMutation({
    mutationFn: (data: any) => api.post('/api/tasks', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      setShowForm(false);
      resetForm();
      Alert.alert('Başarılı', 'Görev eklendi');
    },
    onError: (error: any) => {
      Alert.alert('Hata', error.message || 'Görev eklenemedi');
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => 
      api.put(`/api/tasks/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      setShowForm(false);
      setEditMode(false);
      setSelectedTask(null);
      resetForm();
      Alert.alert('Başarılı', 'Görev güncellendi');
    },
    onError: (error: any) => {
      Alert.alert('Hata', error.message || 'Görev güncellenemedi');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/api/tasks/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      Alert.alert('Başarılı', 'Görev silindi');
    },
    onError: (error: any) => {
      Alert.alert('Hata', error.message || 'Görev silinemedi');
    },
  });

  const toggleCompleteMutation = useMutation({
    mutationFn: ({ id, completed }: { id: string; completed: boolean }) => 
      api.put(`/api/tasks/${id}/complete`, { completed }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
  });

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      assignedTo: '',
      dueDate: '',
      priority: 'medium',
      status: 'pending',
      projectId: '',
    });
  };

  const handleSubmit = () => {
    if (!formData.title || !formData.assignedTo) {
      Alert.alert('Hata', 'Lütfen gerekli alanları doldurun');
      return;
    }

    if (editMode && selectedTask) {
      updateMutation.mutate({ id: selectedTask.ID, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleEdit = (task: any) => {
    setSelectedTask(task);
    setEditMode(true);
    setFormData({
      title: task.Title,
      description: task.Description,
      assignedTo: task.AssignedTo,
      dueDate: task.DueDate,
      priority: task.Priority,
      status: task.Status,
      projectId: task.ProjectId,
    });
    setShowForm(true);
  };

  const handleDelete = (task: any) => {
    Alert.alert(
      'Görev Sil',
      'Bu görevi silmek istediğinize emin misiniz?',
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: 'Sil',
          style: 'destructive',
          onPress: () => deleteMutation.mutate(task.ID),
        },
      ]
    );
  };

  const handleToggleComplete = (task: any) => {
    toggleCompleteMutation.mutate({ id: task.ID, completed: !task.IsCompleted });
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditMode(false);
    setSelectedTask(null);
    resetForm();
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'completed':
        return '#4caf50';
      case 'in-progress':
        return '#2196f3';
      case 'pending':
        return '#ff9800';
      case 'overdue':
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
            <Text className="text-white text-xl font-bold">Görevler</Text>
            <Text className="text-white/80 mt-1">Görev yönetimi</Text>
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
              {editMode ? 'Görev Güncelle' : 'Yeni Görev'}
            </Text>
            <Input
              label="Görev Başlığı"
              value={formData.title}
              onChangeText={(text: string) => setFormData({ ...formData, title: text })}
              icon="task"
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
              label="Atanan Kişi"
              value={formData.assignedTo}
              onChangeText={(text: string) => setFormData({ ...formData, assignedTo: text })}
              icon="person"
              className="mb-3"
            />
            <Input
              label="Son Tarih"
              value={formData.dueDate}
              onChangeText={(text: string) => setFormData({ ...formData, dueDate: text })}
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

      <View className="px-4 mt-6 mb-6">
        <View className="flex-row gap-2 mb-4">
          {['all', 'pending', 'in-progress', 'completed'].map((status) => (
            <TouchableOpacity
              key={status}
              onPress={() => setFilter(status)}
              className={`px-3 py-2 rounded-full ${
                filter === status ? 'bg-primary-500' : 'bg-gray-200'
              }`}
            >
              <Text
                className={`text-xs font-medium ${
                  filter === status ? 'text-white' : 'text-gray-700'
                }`}
              >
                {status === 'all' ? 'Tümü' : status === 'pending' ? 'Bekleyen' : 
                 status === 'in-progress' ? 'Devam Eden' : 'Tamamlanan'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text className="text-lg font-bold text-gray-900 mb-3">
          Görevler ({tasks?.length || 0})
        </Text>

        {isLoading ? (
          <View className="py-8 items-center">
            <Text className="text-gray-600">Yükleniyor...</Text>
          </View>
        ) : tasks?.length > 0 ? (
          tasks.map((task: any, index: number) => (
            <Card key={task.ID || index} className="p-4 mb-3">
              <View className="flex-row items-start justify-between">
                <TouchableOpacity
                  onPress={() => handleToggleComplete(task)}
                  className="flex-row items-center flex-1"
                >
                  <View className="w-6 h-6 rounded-full border-2 items-center justify-center mr-3"
                    style={{ 
                      borderColor: task.IsCompleted ? '#4caf50' : '#d1d5db',
                      backgroundColor: task.IsCompleted ? '#4caf50' : 'transparent'
                    }}
                  >
                    {task.IsCompleted && (
                      <MaterialIcons name="check" size={14} color="white" />
                    )}
                  </View>
                  <View className="flex-1">
                    <Text className={`font-semibold ${task.IsCompleted ? 'text-gray-400 line-through' : 'text-gray-900'}`}>
                      {task.Title}
                    </Text>
                    {task.Description && (
                      <Text className="text-sm text-gray-600 mt-1" numberOfLines={1}>
                        {task.Description}
                      </Text>
                    )}
                    <View className="flex-row items-center mt-2 gap-2">
                      <View
                        className="px-2 py-1 rounded-full"
                        style={{ backgroundColor: `${getPriorityColor(task.Priority)}20` }}
                      >
                        <Text
                          className="text-xs font-medium"
                          style={{ color: getPriorityColor(task.Priority) }}
                        >
                          {task.Priority}
                        </Text>
                      </View>
                      <View
                        className="px-2 py-1 rounded-full"
                        style={{ backgroundColor: `${getStatusColor(task.Status)}20` }}
                      >
                        <Text
                          className="text-xs font-medium"
                          style={{ color: getStatusColor(task.Status) }}
                        >
                          {task.Status}
                        </Text>
                      </View>
                    </View>
                    <View className="flex-row items-center mt-2">
                      <MaterialIcons name="person" size={14} color="#9e9e9e" />
                      <Text className="text-xs text-gray-500 ml-1">{task.AssignedTo}</Text>
                      <MaterialIcons name="event" size={14} color="#9e9e9e" className="ml-3" />
                      <Text className="text-xs text-gray-500 ml-1">{formatDate(task.DueDate)}</Text>
                    </View>
                  </View>
                </TouchableOpacity>
                <View className="flex-row gap-2 ml-2">
                  <TouchableOpacity onPress={() => handleEdit(task)}>
                    <MaterialIcons name="edit" size={20} color="#2196f3" />
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => handleDelete(task)}>
                    <MaterialIcons name="delete" size={20} color="#f44336" />
                  </TouchableOpacity>
                </View>
              </View>
            </Card>
          ))
        ) : (
          <View className="py-12 items-center">
            <MaterialIcons name="task-alt" size={64} color="#d1d5db" />
            <Text className="text-gray-500 mt-4 text-lg">Görev bulunamadı</Text>
            <Text className="text-gray-400 mt-2">Yeni görev eklemek için + butonuna tıklayın</Text>
          </View>
        )}
      </View>
    </ScrollView>
  );
}
