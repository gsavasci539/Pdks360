import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { MaterialIcons } from '@expo/vector-icons';
import { Card, Button, Input } from '@/components/ui';
import { api } from '@/services/api';
import { useTheme } from '@/components/ui/ThemeProvider';

export default function TasksScreen() {
  const queryClient = useQueryClient();
  const { colors, spacing, borderRadius } = useTheme();
  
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
    queryFn: () => api.get(`/tasks?filter=${filter}`),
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
      api.put(`/tasks/${id}`, data),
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
    mutationFn: (id: string) => api.delete(`/tasks/${id}`),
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
      api.put(`/tasks/${id}/complete`, { completed }),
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
    if (!status) return colors.textSecondary;
    switch (status.toLowerCase()) {
      case 'completed':
        return colors.success;
      case 'in-progress':
        return colors.info;
      case 'pending':
        return colors.warning;
      case 'overdue':
        return colors.error;
      default:
        return colors.textSecondary;
    }
  };

  const getPriorityColor = (priority: string) => {
    if (!priority) return colors.textSecondary;
    switch (priority.toLowerCase()) {
      case 'high':
        return colors.error;
      case 'medium':
        return colors.warning;
      case 'low':
        return colors.success;
      default:
        return colors.textSecondary;
    }
  };

  const formatDate = (dateStr: string) => {
    if (!dateStr) return '-';
    const date = new Date(dateStr);
    return date.toLocaleDateString('tr-TR');
  };

  return (
    <ScrollView 
      style={[styles.container, { backgroundColor: colors.canvas }]}
      contentContainerStyle={{ paddingBottom: spacing.xxl }}
    >
      <View style={[styles.header, { backgroundColor: colors.primary }]}>
        <View style={styles.headerContent}>
          <View>
            <Text style={styles.headerTitle}>Görevler</Text>
            <Text style={styles.headerSubtitle}>Görev yönetimi</Text>
          </View>
          <TouchableOpacity
            onPress={() => setShowForm(true)}
            activeOpacity={0.6}
            style={[styles.addButton, { borderRadius: borderRadius.lg }]}
          >
            <MaterialIcons name="add" size={24} color="white" />
          </TouchableOpacity>
        </View>
      </View>

      {showForm && (
        <View style={[styles.formContainer, { paddingHorizontal: spacing.lg }]}>
          <Card shadow="lg">
            <Text style={[styles.cardTitle, { color: colors.text }]}>
              {editMode ? 'Görev Güncelle' : 'Yeni Görev'}
            </Text>
            <Input
              label="Görev Başlığı"
              value={formData.title}
              onChangeText={(text: string) => setFormData({ ...formData, title: text })}
              icon="task"
              style={{ marginBottom: spacing.md }}
            />
            <Input
              label="Açıklama"
              value={formData.description}
              onChangeText={(text: string) => setFormData({ ...formData, description: text })}
              icon="description"
              style={{ marginBottom: spacing.md }}
            />
            <Input
              label="Atanan Kişi"
              value={formData.assignedTo}
              onChangeText={(text: string) => setFormData({ ...formData, assignedTo: text })}
              icon="person"
              style={{ marginBottom: spacing.md }}
            />
            <Input
              label="Son Tarih"
              value={formData.dueDate}
              onChangeText={(text: string) => setFormData({ ...formData, dueDate: text })}
              icon="event"
              style={{ marginBottom: spacing.md }}
            />
            <View style={styles.buttonRow}>
              <Button
                title="İptal"
                onPress={handleCancel}
                variant="outlined"
                style={styles.button}
              />
              <Button
                title={editMode ? 'Güncelle' : 'Ekle'}
                onPress={handleSubmit}
                loading={createMutation.isPending || updateMutation.isPending}
                style={styles.button}
              />
            </View>
          </Card>
        </View>
      )}

      <View style={[styles.listContainer, { paddingHorizontal: spacing.lg }]}>
        <View style={[styles.filterRow, { marginBottom: spacing.md }]}>
          {['all', 'pending', 'in-progress', 'completed'].map((status) => (
            <TouchableOpacity
              key={status}
              onPress={() => setFilter(status)}
              activeOpacity={0.6}
              style={[
                styles.filterButton,
                filter === status 
                  ? { backgroundColor: colors.primary } 
                  : { backgroundColor: colors.border },
                { borderRadius: borderRadius.round, paddingHorizontal: spacing.md, paddingVertical: spacing.sm }
              ]}
            >
              <Text
                style={[
                  styles.filterButtonText,
                  filter === status 
                    ? { color: '#fff' } 
                    : { color: colors.text }
                ]}
              >
                {status === 'all' ? 'Tümü' : status === 'pending' ? 'Bekleyen' : 
                 status === 'in-progress' ? 'Devam Eden' : 'Tamamlanan'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={[styles.listTitle, { color: colors.text }]}>
          Görevler ({tasks?.length || 0})
        </Text>

        {isLoading ? (
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>Yükleniyor...</Text>
          </View>
        ) : tasks?.length > 0 ? (
          tasks.map((task: any, index: number) => (
            <Card key={task.ID || index} shadow="sm">
              <View style={styles.taskRow}>
                <TouchableOpacity
                  onPress={() => handleToggleComplete(task)}
                  style={styles.taskContent}
                >
                  <View style={[styles.checkbox, {
                    borderColor: task.IsCompleted || task.is_completed ? colors.success : colors.border,
                    backgroundColor: task.IsCompleted || task.is_completed ? colors.success : 'transparent',
                    borderRadius: borderRadius.round
                  }]}>
                    {(task.IsCompleted || task.is_completed) && (
                      <MaterialIcons name="check" size={14} color="white" />
                    )}
                  </View>
                  <View style={styles.taskDetails}>
                    <Text style={[styles.taskTitle, (task.IsCompleted || task.is_completed) && styles.taskTitleCompleted, { color: (task.IsCompleted || task.is_completed) ? colors.textSecondary : colors.text }]}>{task.Title || task.title || task.task_name || 'İsimsiz Görev'}</Text>
                    {(task.Description || task.description) && (
                      <Text style={[styles.taskDescription, { color: colors.textSecondary }]} numberOfLines={1}>
                        {task.Description || task.description || '-'}
                      </Text>
                    )}
                    <View style={styles.badgeRow}>
                      <View
                        style={[styles.badge, { backgroundColor: `${getPriorityColor(task.Priority || task.priority)}20`, borderRadius: borderRadius.round }]}
                      >
                        <Text
    style={[styles.badgeText, { color: getPriorityColor(task.Priority || task.priority) }]}
                        >
                          {task.Priority || task.priority || '-'}
                        </Text>
                      </View>
                      <View
                        style={[styles.badge, { backgroundColor: `${getStatusColor(task.Status || task.status)}20`, borderRadius: borderRadius.round }]}
                      >
                        <Text
                          style={[styles.badgeText, { color: getStatusColor(task.Status || task.status) }]}
                        >
                          {task.Status || task.status || '-'}
                        </Text>
                      </View>
                    </View>
                    <View style={styles.metaRow}>
                      <MaterialIcons name="person" size={14} color={colors.border} />
                      <Text style={[styles.metaText, { color: colors.textSecondary }]}>{task.AssignedTo || task.assigned_to || task.assigned_to_name || '-'}</Text>
                      <MaterialIcons name="event" size={14} color={colors.border} style={styles.metaIcon} />
                      <Text style={[styles.metaText, { color: colors.textSecondary }]}>{formatDate(task.DueDate || task.due_date || task.due || '-')}</Text>
                    </View>
                  </View>
                </TouchableOpacity>
                <View style={styles.actionRow}>
                  <TouchableOpacity onPress={() => handleEdit(task)} activeOpacity={0.6}>
                    <MaterialIcons name="edit" size={20} color={colors.info} />
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => handleDelete(task)} activeOpacity={0.6}>
                    <MaterialIcons name="delete" size={20} color={colors.error} />
                  </TouchableOpacity>
                </View>
              </View>
            </Card>
          ))
        ) : (
          <View style={styles.emptyContainer}>
            <MaterialIcons name="task-alt" size={64} color={colors.border} />
            <Text style={[styles.emptyTitle, { color: colors.textSecondary }]}>Görev bulunamadı</Text>
            <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>Yeni görev eklemek için + butonuna tıklayın</Text>
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 32,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  headerTitle: {
    color: 'white',
    fontSize: 20,
    fontWeight: 'bold',
  },
  headerSubtitle: {
    color: 'rgba(255, 255, 255, 0.8)',
    marginTop: 4,
  },
  addButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    padding: 8,
  },
  formContainer: {
    marginTop: -16,
  },
  cardTitle: {
    fontWeight: 'bold',
    marginBottom: 12,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
  },
  button: {
    flex: 1,
  },
  listContainer: {
    marginTop: 24,
    marginBottom: 24,
  },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
  },
  filterButton: {},
  filterButtonText: {
    fontSize: 12,
    fontWeight: '500',
  },
  listTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  loadingContainer: {
    paddingVertical: 32,
    alignItems: 'center',
  },
  loadingText: {},
  taskRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  taskContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  taskDetails: {
    flex: 1,
  },
  taskTitle: {
    fontWeight: '600',
  },
  taskTitleCompleted: {
    textDecorationLine: 'line-through',
  },
  taskDescription: {
    fontSize: 14,
    marginTop: 4,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    gap: 8,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '500',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  metaText: {
    fontSize: 12,
    marginLeft: 4,
  },
  metaIcon: {
    marginLeft: 12,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 8,
    marginLeft: 8,
  },
  emptyContainer: {
    paddingVertical: 48,
    alignItems: 'center',
  },
  emptyTitle: {
    marginTop: 16,
    fontSize: 18,
  },
  emptySubtitle: {
    marginTop: 8,
  },
});
