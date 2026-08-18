import React, { useState, useCallback } from 'react';
import { View, Text, ScrollView, FlatList, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { MaterialIcons } from '@expo/vector-icons';
import { Card, Button, Input, Chip } from '@/components/ui';
import { shiftsAPI } from '@/services/api';
import { useTheme } from '@/components/ui/ThemeProvider';

export default function ShiftsScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { colors, spacing, borderRadius } = useTheme();
  
  const [showForm, setShowForm] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [selectedShift, setSelectedShift] = useState<any>(null);
  const [formData, setFormData] = useState({
    shift_name: '',
    start_time: '',
    end_time: '',
    description: '',
  });

  const { data: shifts, isLoading } = useQuery({
    queryKey: ['shifts'],
    queryFn: shiftsAPI.getAll,
    staleTime: 1000 * 60 * 10, // 10 minutes
  });

  const createMutation = useMutation({
    mutationFn: shiftsAPI.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['shifts'] });
      setShowForm(false);
      setFormData({ shift_name: '', start_time: '', end_time: '', description: '' });
      Alert.alert('Başarılı', 'Vardiya başarıyla oluşturuldu');
    },
    onError: (error: any) => {
      Alert.alert('Hata', error.message || 'Vardiya oluşturulamadı');
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => shiftsAPI.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['shifts'] });
      setShowForm(false);
      setEditMode(false);
      setSelectedShift(null);
      setFormData({ shift_name: '', start_time: '', end_time: '', description: '' });
      Alert.alert('Başarılı', 'Vardiya başarıyla güncellendi');
    },
    onError: (error: any) => {
      Alert.alert('Hata', error.message || 'Vardiya güncellenemedi');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: shiftsAPI.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['shifts'] });
      Alert.alert('Başarılı', 'Vardiya başarıyla silindi');
    },
    onError: (error: any) => {
      Alert.alert('Hata', error.message || 'Vardiya silinemedi');
    },
  });

  const handleSubmit = useCallback(() => {
    if (!formData.shift_name || !formData.start_time || !formData.end_time) {
      Alert.alert('Eksik Bilgi', 'Lütfen tüm zorunlu alanları doldurunuz');
      return;
    }

    if (editMode && selectedShift) {
      updateMutation.mutate({ id: selectedShift.ID, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  }, [formData, editMode, selectedShift, updateMutation, createMutation]);

  const handleEdit = useCallback((shift: any) => {
    setSelectedShift(shift);
    setEditMode(true);
    setFormData({
      shift_name: shift.ShiftName || shift.shift_name || shift.name || '',
      start_time: shift.StartTime || shift.start_time || shift.start || '',
      end_time: shift.EndTime || shift.end_time || shift.end || '',
      description: shift.Description || shift.description || shift.desc || '',
    });
    setShowForm(true);
  }, []);

  const handleDelete = useCallback((shift: any) => {
    Alert.alert(
      'Vardiya Sil',
      'Bu vardiyayı silmek istediğinize emin misiniz?',
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: 'Sil',
          style: 'destructive',
          onPress: () => deleteMutation.mutate(shift.ID),
        },
      ]
    );
  }, [deleteMutation]);

  const handleCancel = useCallback(() => {
    setShowForm(false);
    setEditMode(false);
    setSelectedShift(null);
    setFormData({ shift_name: '', start_time: '', end_time: '', description: '' });
  }, []);

  const calculateDuration = useCallback((startTime: string, endTime: string) => {
    const [startHours, startMinutes] = startTime.split(':').map(Number);
    const [endHours, endMinutes] = endTime.split(':').map(Number);
    
    let startTotalMinutes = startHours * 60 + startMinutes;
    let endTotalMinutes = endHours * 60 + endMinutes;
    
    if (endTotalMinutes < startTotalMinutes) {
      endTotalMinutes += 24 * 60; // Next day
    }
    
    const durationMinutes = endTotalMinutes - startTotalMinutes;
    const hours = Math.floor(durationMinutes / 60);
    const minutes = durationMinutes % 60;
    
    return `${hours} saat ${minutes} dakika`;
  }, []);

  const renderShiftItem = useCallback(({ item }: { item: any }) => (
    <Card key={item.ID || item.id || item.shift_id} shadow="sm">
      <View style={styles.shiftHeader}>
        <View style={styles.shiftInfo}>
          <Text style={[styles.shiftName, { color: colors.text }]}>{item.ShiftName || item.shift_name || item.name || 'İsimsiz Vardiya'}</Text>
          {(item.Description || item.description) && (
            <Text style={[styles.shiftDescription, { color: colors.textSecondary }]}>{item.Description || item.description || '-'}</Text>
          )}
        </View>
        <View style={styles.shiftActions}>
          <TouchableOpacity onPress={() => handleEdit(item)} activeOpacity={0.6}>
            <MaterialIcons name="edit" size={20} color={colors.info} />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => handleDelete(item)} activeOpacity={0.6}>
            <MaterialIcons name="delete" size={20} color={colors.error} />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.shiftMeta}>
        <MaterialIcons name="access-time" size={16} color={colors.success} />
        <Text style={[styles.shiftMetaText, { color: colors.textSecondary }]}>
          {item.StartTime || item.start_time || item.start || '-'} - {item.EndTime || item.end_time || item.end || '-'}
        </Text>
      </View>

      <View style={styles.shiftMeta}>
        <MaterialIcons name="schedule" size={16} color={colors.warning} />
        <Text style={[styles.shiftMetaText, { color: colors.textSecondary }]}>
          Süre: {calculateDuration(item.StartTime, item.EndTime)}
        </Text>
      </View>
    </Card>
  ), [colors, handleEdit, handleDelete, calculateDuration]);

  return (
    <ScrollView 
      style={[styles.container, { backgroundColor: colors.canvas }]}
      contentContainerStyle={{ paddingBottom: spacing.xxl }}
    >
      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.primary }]}>
        <View style={styles.headerContent}>
          <View>
            <Text style={styles.headerTitle}>Vardiya Yönetimi</Text>
            <Text style={styles.headerSubtitle}>Çalışma saatleri tanımları</Text>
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

      {/* Shift Form */}
      {showForm && (
        <View style={[styles.formContainer, { paddingHorizontal: spacing.lg }]}>
          <Card shadow="lg">
            <Text style={[styles.cardTitle, { color: colors.text }]}>
              {editMode ? 'Vardiya Düzenle' : 'Yeni Vardiya'}
            </Text>
            
            <Input
              label="Vardiya Adı"
              placeholder="Örn: Sabah Vardiyası"
              value={formData.shift_name}
              onChangeText={(text: string) => setFormData({ ...formData, shift_name: text })}
              icon="work"
              style={{ marginBottom: spacing.md }}
            />

            <Input
              label="Başlangıç Saati"
              placeholder="09:00"
              value={formData.start_time}
              onChangeText={(text: string) => setFormData({ ...formData, start_time: text })}
              icon="schedule"
              style={{ marginBottom: spacing.md }}
            />

            <Input
              label="Bitiş Saati"
              placeholder="18:00"
              value={formData.end_time}
              onChangeText={(text: string) => setFormData({ ...formData, end_time: text })}
              icon="schedule"
              style={{ marginBottom: spacing.md }}
            />

            <Input
              label="Açıklama"
              placeholder="Vardiya açıklaması..."
              value={formData.description}
              onChangeText={(text: string) => setFormData({ ...formData, description: text })}
              icon="description"
              multiline
              numberOfLines={3}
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
                title={editMode ? 'Güncelle' : 'Oluştur'}
                onPress={handleSubmit}
                loading={createMutation.isPending || updateMutation.isPending}
                style={styles.button}
              />
            </View>
          </Card>
        </View>
      )}

      {/* Shifts List */}
      <View style={[styles.listContainer, { paddingHorizontal: spacing.lg }]}>
        <Text style={[styles.listTitle, { color: colors.text }]}>
          Vardiyalar ({shifts?.length || 0})
        </Text>
        
        {isLoading ? (
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>Yükleniyor...</Text>
          </View>
        ) : shifts?.length > 0 ? (
          <FlatList
            data={shifts}
            renderItem={renderShiftItem}
            keyExtractor={(item) => String(item.ID)}
            contentContainerStyle={{ paddingBottom: spacing.lg }}
          />
        ) : (
          <View style={styles.emptyContainer}>
            <MaterialIcons name="work-outline" size={64} color={colors.border} />
            <Text style={[styles.emptyTitle, { color: colors.textSecondary }]}>Vardiya bulunamadı</Text>
            <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>Yeni vardiya oluşturmak için + butonuna tıklayın</Text>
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
  shiftHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  shiftInfo: {
    flex: 1,
  },
  shiftName: {
    fontWeight: 'bold',
    fontSize: 18,
  },
  shiftDescription: {
    fontSize: 14,
    marginTop: 4,
  },
  shiftActions: {
    flexDirection: 'row',
    gap: 8,
  },
  shiftMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  shiftMetaText: {
    marginLeft: 8,
    fontSize: 14,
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
