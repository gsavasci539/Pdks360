import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { MaterialIcons } from '@expo/vector-icons';
import { Card, Button, Input } from '@/components/ui';
import { api } from '@/services/api';
import { useTheme } from '@/components/ui/ThemeProvider';

export default function CafeteriaScreen() {
  const queryClient = useQueryClient();
  const { colors, spacing, borderRadius } = useTheme();
  
  const [showForm, setShowForm] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState<any>(null);
  const [formData, setFormData] = useState({
    employeeId: '',
    date: '',
    meal: '',
    shuttle: false,
    status: 'pending',
    notes: '',
  });

  const { data: entries, isLoading } = useQuery({
    queryKey: ['cafeteria'],
    queryFn: () => api.get('/api/cafeteria'),
  });

  const createMutation = useMutation({
    mutationFn: (data: any) => api.post('/api/cafeteria', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cafeteria'] });
      setShowForm(false);
      resetForm();
      Alert.alert('Başarılı', 'Yemek kaydı eklendi');
    },
    onError: (error: any) => {
      Alert.alert('Hata', error.message || 'Kayıt eklenemedi');
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => 
      api.put(`/cafeteria/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cafeteria'] });
      setShowForm(false);
      setEditMode(false);
      setSelectedEntry(null);
      resetForm();
      Alert.alert('Başarılı', 'Yemek kaydı güncellendi');
    },
    onError: (error: any) => {
      Alert.alert('Hata', error.message || 'Kayıt güncellenemedi');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/cafeteria/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cafeteria'] });
      Alert.alert('Başarılı', 'Yemek kaydı silindi');
    },
    onError: (error: any) => {
      Alert.alert('Hata', error.message || 'Kayıt silinemedi');
    },
  });

  const resetForm = () => {
    setFormData({
      employeeId: '',
      date: '',
      meal: '',
      shuttle: false,
      status: 'pending',
      notes: '',
    });
  };

  const handleSubmit = () => {
    if (!formData.employeeId || !formData.date || !formData.meal) {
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
      meal: entry.Meal,
      shuttle: entry.Shuttle,
      status: entry.Status,
      notes: entry.Notes,
    });
    setShowForm(true);
  };

  const handleDelete = (entry: any) => {
    Alert.alert(
      'Kayıt Sil',
      'Bu yemek kaydını silmek istediğinize emin misiniz?',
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

  const handleCancel = () => {
    setShowForm(false);
    setEditMode(false);
    setSelectedEntry(null);
    resetForm();
  };

  const getMealIcon = (meal: string) => {
    if (!meal) return 'restaurant-menu';
    switch (meal.toLowerCase()) {
      case 'kahvaltı':
        return 'free-breakfast';
      case 'öğle':
        return 'restaurant';
      case 'akşam':
        return 'dinner-dining';
      default:
        return 'restaurant-menu';
    }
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
            <Text style={styles.headerTitle}>Yemekhane</Text>
            <Text style={styles.headerSubtitle}>Yemek kayıt yönetimi</Text>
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
              label="Öğün (Kahvaltı/Öğle/Akşam)"
              value={formData.meal}
              onChangeText={(text: string) => setFormData({ ...formData, meal: text })}
              icon="restaurant"
              style={{ marginBottom: spacing.md }}
            />
            <Input
              label="Notlar"
              value={formData.notes}
              onChangeText={(text: string) => setFormData({ ...formData, notes: text })}
              icon="note"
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
          Kayıtlar ({entries?.length || 0})
        </Text>

        {isLoading ? (
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>Yükleniyor...</Text>
          </View>
        ) : entries?.length > 0 ? (
          entries.map((entry: any, index: number) => (
            <Card key={entry.ID || index} shadow="sm">
              <View style={styles.entryHeader}>
                <View style={styles.entryInfo}>
                  <View style={[styles.entryIcon, { backgroundColor: `${colors.warning}20`, borderRadius: borderRadius.round }]}>
                    <MaterialIcons
                      name={getMealIcon(entry.Meal)}
                      size={20}
                      color={colors.warning}
                    />
                  </View>
                  <View style={styles.entryDetails}>
                    <Text style={[styles.entryName, { color: colors.text }]}>
                      {entry.EmployeeName || entry.employee_name || entry.EmployeeId || entry.employee_id || 'Bilinmeyen Çalışan'}
                    </Text>
                    <View style={styles.entryMeta}>
                      <Text style={[styles.entryMetaText, { color: colors.textSecondary }]}>
                        {entry.Meal || entry.meal || entry.meal_type || '-'} - {formatDate(entry.Date || entry.date || entry.entry_date || '-')}
                      </Text>
                      {(entry.Shuttle || entry.shuttle) && (
                        <MaterialIcons name="directions-bus" size={16} color={colors.info} />
                      )}
                    </View>
                  </View>
                </View>
                <View style={styles.entryActions}>
                  <View
                    style={[styles.statusBadge, { backgroundColor: `${getStatusColor(entry.Status || entry.status || entry.entry_status)}20`, borderRadius: borderRadius.round }]}
                  >
                    <Text
                      style={[styles.statusBadgeText, { color: getStatusColor(entry.Status || entry.status || entry.entry_status) }]}
                    >
                      {entry.Status || entry.status || entry.entry_status || '-'}
                    </Text>
                  </View>
                  <TouchableOpacity onPress={() => handleEdit(entry)} activeOpacity={0.6}>
                    <MaterialIcons name="edit" size={20} color={colors.info} />
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => handleDelete(entry)} activeOpacity={0.6}>
                    <MaterialIcons name="delete" size={20} color={colors.error} />
                  </TouchableOpacity>
                </View>
              </View>
            </Card>
          ))
        ) : (
          <View style={styles.emptyContainer}>
            <MaterialIcons name="restaurant-menu" size={64} color={colors.border} />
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
  entryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  entryInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  entryIcon: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  entryDetails: {
    marginLeft: 12,
    flex: 1,
  },
  entryName: {
    fontWeight: '600',
  },
  entryMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  entryMetaText: {
    fontSize: 14,
  },
  entryActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  statusBadgeText: {
    fontSize: 12,
    fontWeight: '500',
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
