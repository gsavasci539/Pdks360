import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { MaterialIcons } from '@expo/vector-icons';
import { Card, Button, Input } from '@/components/ui';
import { api } from '@/services/api';
import { useTheme } from '@/components/ui/ThemeProvider';

export default function TimesheetScreen() {
  const queryClient = useQueryClient();
  const { colors, spacing, borderRadius } = useTheme();
  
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
    queryFn: () => api.get(`/timesheets?filter=${filter}`),
  });

  const createMutation = useMutation({
    mutationFn: (data: any) => api.post('/timesheets', data),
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
      api.put(`/timesheets/${id}`, data),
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
    mutationFn: (id: string) => api.delete(`timesheets/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['timesheets'] });
      Alert.alert('Başarılı', 'Kayıt silindi');
    },
    onError: (error: any) => {
      Alert.alert('Hata', error.message || 'Kayıt silinemedi');
    },
  });

  const submitMutation = useMutation({
    mutationFn: (id: string) => api.put(`/timesheets/${id}/submit`),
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
    if (!status) return colors.textSecondary;
    switch (status.toLowerCase()) {
      case 'approved':
        return colors.success;
      case 'rejected':
        return colors.error;
      case 'pending':
        return colors.warning;
      case 'submitted':
        return colors.info;
      default:
        return colors.textSecondary;
    }
  };

  const formatDate = (dateStr: string) => {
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
            <Text style={styles.headerTitle}>Zaman Çizelgesi</Text>
            <Text style={styles.headerSubtitle}>Çalışma saatleri takibi</Text>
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
              {editMode ? 'Kayıt Güncelle' : 'Yeni Kayıt'}
            </Text>
            <Input
              label="Personel ID"
              value={formData.employeeId}
              onChangeText={(text: string) => setFormData({ ...formData, employeeId: text })}
              icon="person"
              style={{ marginBottom: spacing.md }}
            />
            <Input
              label="Tarih"
              value={formData.date}
              onChangeText={(text: string) => setFormData({ ...formData, date: text })}
              icon="calendar-today"
              style={{ marginBottom: spacing.md }}
            />
            <Input
              label="Proje"
              value={formData.project}
              onChangeText={(text: string) => setFormData({ ...formData, project: text })}
              icon="folder"
              style={{ marginBottom: spacing.md }}
            />
            <Input
              label="Görev"
              value={formData.task}
              onChangeText={(text: string) => setFormData({ ...formData, task: text })}
              icon="task"
              style={{ marginBottom: spacing.md }}
            />
            <Input
              label="Saat"
              value={formData.hours}
              onChangeText={(text: string) => setFormData({ ...formData, hours: text })}
              icon="schedule"
              style={{ marginBottom: spacing.md }}
              keyboardType="decimal-pad"
            />
            <Input
              label="Açıklama"
              value={formData.description}
              onChangeText={(text: string) => setFormData({ ...formData, description: text })}
              icon="description"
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
          {['day', 'week', 'month'].map((period) => (
            <TouchableOpacity
              key={period}
              onPress={() => setFilter(period)}
              activeOpacity={0.6}
              style={[
                styles.filterButton,
                filter === period 
                  ? { backgroundColor: colors.primary } 
                  : { backgroundColor: colors.border },
                { borderRadius: borderRadius.round, paddingHorizontal: spacing.md, paddingVertical: spacing.sm }
              ]}
            >
              <Text
                style={[
                  styles.filterButtonText,
                  filter === period 
                    ? { color: '#fff' } 
                    : { color: colors.text }
                ]}
              >
                {period === 'day' ? 'Günlük' : period === 'week' ? 'Haftalık' : 'Aylık'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={[styles.listTitle, { color: colors.text }]}>
          Kayıtlar ({timesheets?.length || 0})
        </Text>

        {isLoading ? (
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>Yükleniyor...</Text>
          </View>
        ) : timesheets?.length > 0 ? (
          timesheets.map((entry: any, index: number) => (
            <Card key={entry.ID || index} shadow="sm">
              <View style={styles.timesheetHeader}>
                <View style={styles.timesheetInfo}>
                  <View style={[styles.timesheetIcon, { backgroundColor: `${colors.info}20`, borderRadius: borderRadius.round }]}>
                    <MaterialIcons name="schedule" size={20} color={colors.info} />
                  </View>
                  <View style={styles.timesheetDetails}>
                    <Text style={[styles.timesheetTitle, { color: colors.text }]}>{entry.EmployeeName || entry.EmployeeId || entry.employee_name || entry.employee_id || 'Bilinmeyen Çalışan'}</Text>
                    <Text style={[styles.timesheetProject, { color: colors.textSecondary }]}>{entry.Project || entry.project || entry.ProjectName || entry.project_name || '-'}</Text>
                  </View>
                </View>
                <View
                  style={[
                    styles.statusBadge,
                    { backgroundColor: `${getStatusColor(entry.Status || entry.status)}20`, borderRadius: borderRadius.round }
                  ]}
                >
                  <Text
                    style={[
                      styles.statusText,
                      { color: getStatusColor(entry.Status || entry.status) }
                    ]}
                  >
                    {entry.Status || entry.status || '-'}
                  </Text>
                </View>
              </View>

              <View style={[styles.timesheetMeta, { backgroundColor: colors.canvas, borderRadius: borderRadius.lg }]}>
                <View style={styles.metaRow}>
                  <View style={styles.metaItem}>
                    <MaterialIcons name="calendar-today" size={14} color={colors.border} />
                    <Text style={[styles.metaText, { color: colors.textSecondary }]}>{formatDate(entry.Date || entry.date || '-')}</Text>
                  </View>
                  <View style={styles.metaItem}>
                    <MaterialIcons name="access-time" size={14} color={colors.border} />
                    <Text style={[styles.metaTextBold, { color: colors.text }]}>{entry.Hours || entry.hours || 0} saat</Text>
                  </View>
                </View>
                {entry.Task && (
                  <View style={styles.metaRow}>
                    <MaterialIcons name="task" size={14} color={colors.border} />
                    <Text style={[styles.metaText, { color: colors.textSecondary }]}>{entry.Task || entry.task || '-'}</Text>
                  </View>
                )}
              </View>

              {entry.Description && (
                <Text style={[styles.timesheetDescription, { color: colors.textSecondary }]} numberOfLines={2}>
                  "{entry.Description}"
                </Text>
              )}

              <View style={styles.actionRow}>
                {entry.Status === 'pending' && (
                  <Button
                    title="Onaya Gönder"
                    onPress={() => handleSubmitForApproval(entry)}
                    variant="outlined"
                    style={styles.actionButton}
                    loading={submitMutation.isPending}
                  />
                )}
                <TouchableOpacity onPress={() => handleEdit(entry)} style={styles.actionButton} activeOpacity={0.6}>
                  <View style={[styles.editButton, { backgroundColor: `${colors.info}20`, borderRadius: borderRadius.lg }]}>
                    <MaterialIcons name="edit" size={20} color={colors.info} />
                  </View>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => handleDelete(entry)} style={styles.actionButton} activeOpacity={0.6}>
                  <View style={[styles.deleteButton, { backgroundColor: `${colors.error}20`, borderRadius: borderRadius.lg }]}>
                    <MaterialIcons name="delete" size={20} color={colors.error} />
                  </View>
                </TouchableOpacity>
              </View>
            </Card>
          ))
        ) : (
          <View style={styles.emptyContainer}>
            <MaterialIcons name="schedule" size={64} color={colors.border} />
            <Text style={[styles.emptyTitle, { color: colors.textSecondary }]}>Kayıt bulunamadı</Text>
            <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>Yeni kayıt eklemek için + butonuna tıklayın</Text>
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
    fontSize: 14,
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
  timesheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  timesheetInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  timesheetIcon: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timesheetDetails: {
    marginLeft: 12,
    flex: 1,
  },
  timesheetTitle: {
    fontWeight: '600',
  },
  timesheetProject: {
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
  timesheetMeta: {
    padding: 12,
    marginBottom: 8,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metaText: {
    fontSize: 14,
    marginLeft: 4,
  },
  metaTextBold: {
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 4,
  },
  timesheetDescription: {
    fontSize: 14,
    marginBottom: 8,
    fontStyle: 'italic',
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
