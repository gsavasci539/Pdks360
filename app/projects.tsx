import React, { useState, useCallback } from 'react';
import { View, Text, ScrollView, FlatList, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { MaterialIcons } from '@expo/vector-icons';
import { Card, Button, Input } from '@/components/ui';
import { projectsAPI } from '@/services/api';
import { useTheme } from '@/components/ui/ThemeProvider';

export default function ProjectsScreen() {
  const queryClient = useQueryClient();
  const { colors, spacing, borderRadius } = useTheme();
  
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
    queryFn: () => projectsAPI.getAll(),
  });

  const createMutation = useMutation({
    mutationFn: (data: any) => projectsAPI.create(data),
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
      projectsAPI.update(id, data),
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
    mutationFn: (id: string) => projectsAPI.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      Alert.alert('Başarılı', 'Proje silindi');
    },
    onError: (error: any) => {
      Alert.alert('Hata', error.message || 'Proje silinemedi');
    },
  });

  const resetForm = useCallback(() => {
    setFormData({
      name: '',
      description: '',
      startDate: '',
      endDate: '',
      status: 'active',
      priority: 'medium',
      assignedTo: '',
    });
  }, []);

  const handleSubmit = useCallback(() => {
    if (!formData.name || !formData.startDate) {
      Alert.alert('Hata', 'Lütfen gerekli alanları doldurun');
      return;
    }

    if (editMode && selectedProject) {
      updateMutation.mutate({ id: selectedProject.ID, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  }, [formData, editMode, selectedProject, updateMutation, createMutation]);

  const handleEdit = useCallback((project: any) => {
    setSelectedProject(project);
    setEditMode(true);
    setFormData({
      name: project.Name || project.name || project.project_name || '',
      description: project.Description || project.description || project.desc || '',
      startDate: project.StartDate || project.start_date || project.start || '',
      endDate: project.EndDate || project.end_date || project.end || '',
      status: project.Status || project.status || project.project_status || '',
      priority: project.Priority || project.priority || project.project_priority || '',
      assignedTo: project.AssignedTo || project.assigned_to || project.assigned_to_name || '',
    });
    setShowForm(true);
  }, []);

  const handleDelete = useCallback((project: any) => {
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
  }, [deleteMutation]);

  const handleCancel = useCallback(() => {
    setShowForm(false);
    setEditMode(false);
    setSelectedProject(null);
    resetForm();
  }, [resetForm]);

  const getStatusColor = useCallback((status: string) => {
    if (!status) return colors.textSecondary;
    switch (status.toLowerCase()) {
      case 'active':
        return colors.success;
      case 'completed':
        return colors.info;
      case 'on-hold':
        return colors.warning;
      case 'cancelled':
        return colors.error;
      default:
        return colors.textSecondary;
    }
  }, [colors]);

  const getPriorityColor = useCallback((priority: string) => {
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
  }, [colors]);

  const formatDate = useCallback((dateStr: string) => {
    if (!dateStr) return '-';
    const date = new Date(dateStr);
    return date.toLocaleDateString('tr-TR');
  }, []);

  const renderProjectItem = useCallback(({ item }: { item: any }) => (
    <Card key={item.ID || item.id || item.project_id} shadow="sm">
      <View style={styles.projectHeader}>
        <View style={styles.projectInfo}>
          <View style={[styles.projectIcon, { backgroundColor: `${colors.primary}20`, borderRadius: borderRadius.round }]}>
            <MaterialIcons name="folder" size={20} color={colors.primary} />
          </View>
          <View style={styles.projectDetails}>
            <Text style={[styles.projectName, { color: colors.text }]}>{item.Name || item.name || item.project_name || 'İsimsiz Proje'}</Text>
            {(item.AssignedTo || item.assigned_to || item.assigned_to_name) && (
              <Text style={[styles.assignedTo, { color: colors.textSecondary }]}>{item.AssignedTo || item.assigned_to || item.assigned_to_name || '-'}</Text>
            )}
          </View>
        </View>
        <View style={styles.badges}>
          <View
            style={[styles.badge, { backgroundColor: `${getPriorityColor(item.Priority || item.priority || item.project_priority)}20`, borderRadius: borderRadius.round }]}
          >
            <Text
              style={[styles.badgeText, { color: getPriorityColor(item.Priority || item.priority || item.project_priority) }]}
            >
              {item.Priority || item.priority || item.project_priority || '-'}
            </Text>
          </View>
          <View
            style={[styles.badge, { backgroundColor: `${getStatusColor(item.Status || item.status || item.project_status)}20`, borderRadius: borderRadius.round }]}
          >
            <Text
              style={[styles.badgeText, { color: getStatusColor(item.Status || item.status || item.project_status) }]}
            >
              {item.Status || item.status || item.project_status || '-'}
            </Text>
          </View>
        </View>
      </View>

      {(item.Description || item.description) && (
        <Text style={[styles.projectDescription, { color: colors.textSecondary }]} numberOfLines={2}>
          {item.Description || item.description || item.desc || '-'}
        </Text>
      )}

      <View style={styles.projectFooter}>
        <View style={styles.dateInfo}>
          <MaterialIcons name="calendar-today" size={14} color={colors.border} />
          <Text style={[styles.dateText, { color: colors.textSecondary }]}>
            {formatDate(item.StartDate)} - {formatDate(item.EndDate)}
          </Text>
        </View>
        <View style={styles.actions}>
          <TouchableOpacity onPress={() => handleEdit(item)} activeOpacity={0.6}>
            <MaterialIcons name="edit" size={20} color={colors.info} />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => handleDelete(item)} activeOpacity={0.6}>
            <MaterialIcons name="delete" size={20} color={colors.error} />
          </TouchableOpacity>
        </View>
      </View>
    </Card>
  ), [colors, borderRadius, getPriorityColor, getStatusColor, formatDate, handleEdit, handleDelete]);

  return (
    <ScrollView 
      style={[styles.container, { backgroundColor: colors.canvas }]}
      contentContainerStyle={{ paddingBottom: spacing.xxl }}
    >
      <View style={[styles.header, { backgroundColor: colors.primary }]}>
        <View style={styles.headerContent}>
          <View>
            <Text style={styles.headerTitle}>Projeler</Text>
            <Text style={styles.headerSubtitle}>Proje yönetimi</Text>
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
              {editMode ? 'Proje Güncelle' : 'Yeni Proje'}
            </Text>
            <Input
              label="Proje Adı"
              value={formData.name}
              onChangeText={(text: string) => setFormData({ ...formData, name: text })}
              icon="folder"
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
              label="Başlangıç Tarihi"
              value={formData.startDate}
              onChangeText={(text: string) => setFormData({ ...formData, startDate: text })}
              icon="calendar-today"
              style={{ marginBottom: spacing.md }}
            />
            <Input
              label="Bitiş Tarihi"
              value={formData.endDate}
              onChangeText={(text: string) => setFormData({ ...formData, endDate: text })}
              icon="event"
              style={{ marginBottom: spacing.md }}
            />
            <Input
              label="Atanan Kişi"
              value={formData.assignedTo}
              onChangeText={(text: string) => setFormData({ ...formData, assignedTo: text })}
              icon="person"
              style={{ marginBottom: spacing.md }}
            />
            <View style={[styles.buttonRow, { marginTop: spacing.xxl }]}>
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
        <Text style={[styles.listTitle, { color: colors.text }]}>
          Projeler ({projects?.length || 0})
        </Text>

        {isLoading ? (
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>Yükleniyor...</Text>
          </View>
        ) : projects?.length > 0 ? (
          <FlatList
            data={projects}
            renderItem={renderProjectItem}
            keyExtractor={(item) => String(item.ID)}
            contentContainerStyle={{ paddingBottom: spacing.lg }}
          />
        ) : (
          <View style={styles.emptyContainer}>
            <MaterialIcons name="folder-open" size={64} color={colors.border} />
            <Text style={[styles.emptyTitle, { color: colors.textSecondary }]}>Proje bulunamadı</Text>
            <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>Yeni proje eklemek için + butonuna tıklayın</Text>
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
  projectHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  projectInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  projectIcon: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  projectDetails: {
    marginLeft: 12,
    flex: 1,
  },
  projectName: {
    fontWeight: '600',
  },
  assignedTo: {
    fontSize: 12,
  },
  badges: {
    flexDirection: 'row',
    alignItems: 'center',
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
  projectDescription: {
    fontSize: 14,
    marginBottom: 8,
  },
  projectFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dateInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dateText: {
    fontSize: 12,
    marginLeft: 4,
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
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
