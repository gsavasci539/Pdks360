import React, { useState, useCallback } from 'react';
import { View, Text, ScrollView, FlatList, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { MaterialIcons } from '@expo/vector-icons';
import { Card, Button, Input } from '@/components/ui';
import { api } from '@/services/api';
import { useTheme } from '@/components/ui/ThemeProvider';

export default function TrainingScreen() {
  const queryClient = useQueryClient();
  const { colors, spacing, borderRadius } = useTheme();
  
  const [showForm, setShowForm] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [selectedTraining, setSelectedTraining] = useState<any>(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    instructor: '',
    startDate: '',
    endDate: '',
    location: '',
    status: 'upcoming',
    capacity: '',
  });

  const { data: trainings, isLoading } = useQuery({
    queryKey: ['trainings'],
    queryFn: () => api.get('/trainings'),
  });

  const createMutation = useMutation({
    mutationFn: (data: any) => api.post('/trainings', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['trainings'] });
      setShowForm(false);
      resetForm();
      Alert.alert('Başarılı', 'Eğitim eklendi');
    },
    onError: (error: any) => {
      Alert.alert('Hata', error.message || 'Eğitim eklenemedi');
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => 
      api.put(`/trainings/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['trainings'] });
      setShowForm(false);
      setEditMode(false);
      setSelectedTraining(null);
      resetForm();
      Alert.alert('Başarılı', 'Eğitim güncellendi');
    },
    onError: (error: any) => {
      Alert.alert('Hata', error.message || 'Eğitim güncellenemedi');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/trainings/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['trainings'] });
      Alert.alert('Başarılı', 'Eğitim silindi');
    },
    onError: (error: any) => {
      Alert.alert('Hata', error.message || 'Eğitim silinemedi');
    },
  });

  const resetForm = useCallback(() => {
    setFormData({
      title: '',
      description: '',
      instructor: '',
      startDate: '',
      endDate: '',
      location: '',
      status: 'upcoming',
      capacity: '',
    });
  }, []);

  const handleSubmit = useCallback(() => {
    if (!formData.title || !formData.instructor || !formData.startDate) {
      Alert.alert('Hata', 'Lütfen gerekli alanları doldurun');
      return;
    }

    if (editMode && selectedTraining) {
      updateMutation.mutate({ id: selectedTraining.ID, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  }, [formData, editMode, selectedTraining, updateMutation, createMutation]);

  const handleEdit = useCallback((training: any) => {
    setSelectedTraining(training);
    setEditMode(true);
    setFormData({
      title: training.Title,
      description: training.Description,
      instructor: training.Instructor,
      startDate: training.StartDate,
      endDate: training.EndDate,
      location: training.Location,
      status: training.Status,
      capacity: training.Capacity,
    });
    setShowForm(true);
  }, []);

  const handleDelete = useCallback((training: any) => {
    Alert.alert(
      'Eğitim Sil',
      'Bu eğitimi silmek istediğinize emin misiniz?',
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: 'Sil',
          style: 'destructive',
          onPress: () => deleteMutation.mutate(training.ID),
        },
      ]
    );
  }, [deleteMutation]);

  const handleCancel = useCallback(() => {
    setShowForm(false);
    setEditMode(false);
    setSelectedTraining(null);
    resetForm();
  }, [resetForm]);

  const getStatusColor = useCallback((status: string) => {
    if (!status) return colors.textSecondary;
    switch (status.toLowerCase()) {
      case 'upcoming':
        return colors.info;
      case 'ongoing':
        return colors.warning;
      case 'completed':
        return colors.success;
      case 'cancelled':
        return colors.error;
      default:
        return colors.textSecondary;
    }
  }, [colors]);

  const formatDate = useCallback((dateStr: string) => {
    if (!dateStr) return '-';
    const date = new Date(dateStr);
    return date.toLocaleDateString('tr-TR');
  }, []);

  const renderTrainingItem = useCallback(({ item }: { item: any }) => (
    <Card key={item.ID || item.id || item.training_id} shadow="sm">
      <View style={styles.trainingHeader}>
        <View style={styles.trainingInfo}>
          <View style={[styles.trainingIcon, { backgroundColor: `${colors.warning}20`, borderRadius: borderRadius.round }]}>
            <MaterialIcons name="school" size={20} color={colors.warning} />
          </View>
          <View style={styles.trainingDetails}>
            <Text style={[styles.trainingTitle, { color: colors.text }]}>{item.Title || item.title || item.training_name || 'İsimsiz Eğitim'}</Text>
            <Text style={[styles.trainingInstructor, { color: colors.textSecondary }]}>{item.Instructor || item.instructor || item.trainer || '-'}</Text>
          </View>
        </View>
        <View
          style={[
            styles.statusBadge,
            { backgroundColor: `${getStatusColor(item.Status || item.status || item.training_status)}20`, borderRadius: borderRadius.round }
          ]}
        >
          <Text
            style={[
              styles.statusText,
              { color: getStatusColor(item.Status || item.status || item.training_status) }
            ]}
          >
            {item.Status || item.status || item.training_status || '-'}
          </Text>
        </View>
      </View>

      {(item.Description || item.description) && (
        <Text style={[styles.trainingDescription, { color: colors.textSecondary }]} numberOfLines={2}>
          {item.Description || item.description || '-'}
        </Text>
      )}

      <View style={[styles.trainingMeta, { backgroundColor: colors.canvas, borderRadius: borderRadius.lg }]}>
        <View style={styles.metaRow}>
          <MaterialIcons name="calendar-today" size={14} color={colors.border} />
          <Text style={[styles.metaText, { color: colors.textSecondary }]}>{formatDate(item.StartDate || item.start_date || item.start_date_time || '-')}</Text>
        </View>
        <View style={styles.metaRow}>
          <MaterialIcons name="location-on" size={14} color={colors.border} />
          <Text style={[styles.metaText, { color: colors.textSecondary }]}>{item.Location || item.location || item.venue || '-'}</Text>
        </View>
        <View style={styles.metaRow}>
          <MaterialIcons name="people" size={14} color={colors.border} />
          <Text style={[styles.metaText, { color: colors.textSecondary }]}>{item.Capacity || item.capacity || item.max_capacity || '-'}</Text>
        </View>
      </View>

      <View style={styles.actionRow}>
        <TouchableOpacity onPress={() => handleEdit(item)} style={styles.actionButton} activeOpacity={0.6}>
          <View style={[styles.editButton, { backgroundColor: `${colors.info}20`, borderRadius: borderRadius.lg }]}>
            <MaterialIcons name="edit" size={20} color={colors.info} />
          </View>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => handleDelete(item)} style={styles.actionButton} activeOpacity={0.6}>
          <View style={[styles.deleteButton, { backgroundColor: `${colors.error}20`, borderRadius: borderRadius.lg }]}>
            <MaterialIcons name="delete" size={20} color={colors.error} />
          </View>
        </TouchableOpacity>
      </View>
    </Card>
  ), [colors, borderRadius, getStatusColor, formatDate, handleEdit, handleDelete]);

  return (
    <ScrollView 
      style={[styles.container, { backgroundColor: colors.canvas }]}
      contentContainerStyle={{ paddingBottom: spacing.xxl }}
    >
      <View style={[styles.header, { backgroundColor: colors.primary }]}>
        <View style={styles.headerContent}>
          <View>
            <Text style={styles.headerTitle}>Eğitim Yönetimi</Text>
            <Text style={styles.headerSubtitle}>Personel eğitimleri</Text>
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
              {editMode ? 'Eğitim Güncelle' : 'Yeni Eğitim'}
            </Text>
            <Input
              label="Eğitim Başlığı"
              value={formData.title}
              onChangeText={(text: string) => setFormData({ ...formData, title: text })}
              icon="school"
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
              label="Eğitmen"
              value={formData.instructor}
              onChangeText={(text: string) => setFormData({ ...formData, instructor: text })}
              icon="person"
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
              label="Konum"
              value={formData.location}
              onChangeText={(text: string) => setFormData({ ...formData, location: text })}
              icon="location-on"
              style={{ marginBottom: spacing.md }}
            />
            <Input
              label="Kapasite"
              value={formData.capacity}
              onChangeText={(text: string) => setFormData({ ...formData, capacity: text })}
              icon="people"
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
        <Text style={[styles.listTitle, { color: colors.text }]}>
          Eğitimler ({trainings?.length || 0})
        </Text>

        {isLoading ? (
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>Yükleniyor...</Text>
          </View>
        ) : trainings?.length > 0 ? (
          <FlatList
            data={trainings}
            renderItem={renderTrainingItem}
            keyExtractor={(item) => String(item.ID)}
            contentContainerStyle={{ paddingBottom: spacing.lg }}
          />
        ) : (
          <View style={styles.emptyContainer}>
            <MaterialIcons name="school" size={64} color={colors.border} />
            <Text style={[styles.emptyTitle, { color: colors.textSecondary }]}>Eğitim bulunamadı</Text>
            <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>Yeni eğitim eklemek için + butonuna tıklayın</Text>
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
  trainingHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  trainingInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  trainingIcon: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  trainingDetails: {
    marginLeft: 12,
    flex: 1,
  },
  trainingTitle: {
    fontWeight: '600',
  },
  trainingInstructor: {
    fontSize: 14,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '500',
  },
  trainingDescription: {
    fontSize: 14,
    marginBottom: 8,
  },
  trainingMeta: {
    padding: 12,
    marginBottom: 8,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  metaText: {
    fontSize: 14,
    marginLeft: 4,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    flex: 1,
  },
  editButton: {
    padding: 8,
    alignItems: 'center',
  },
  deleteButton: {
    padding: 8,
    alignItems: 'center',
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
