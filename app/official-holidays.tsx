import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { MaterialIcons } from '@expo/vector-icons';
import { Card, Button, Input } from '@/components/ui';
import { formatDate } from '@/utils/helpers';
import { officialHolidaysAPI } from '@/services/api';
import { useTheme } from '@/components/ui/ThemeProvider';

export default function OfficialHolidaysScreen() {
  const queryClient = useQueryClient();
  const { colors, spacing, borderRadius } = useTheme();
  
  const [showForm, setShowForm] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [selectedHoliday, setSelectedHoliday] = useState<any>(null);
  const [holidayData, setHolidayData] = useState({
    name: '',
    startDate: '',
    endDate: '',
  });
  const [autoYear, setAutoYear] = useState(new Date().getFullYear());
  const [autoHolidays, setAutoHolidays] = useState<any[]>([]);

  const { data: holidays, isLoading } = useQuery({
    queryKey: ['official-holidays'],
    queryFn: officialHolidaysAPI.getAll,
  });

  const createMutation = useMutation({
    mutationFn: officialHolidaysAPI.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['official-holidays'] });
      setShowForm(false);
      setHolidayData({ name: '', startDate: '', endDate: '' });
      Alert.alert('Başarılı', 'Resmi tatil eklendi');
    },
    onError: (error: any) => {
      Alert.alert('Hata', error.response?.data?.error || 'Tatil eklenemedi');
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => officialHolidaysAPI.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['official-holidays'] });
      setShowForm(false);
      setEditMode(false);
      setSelectedHoliday(null);
      setHolidayData({ name: '', startDate: '', endDate: '' });
      Alert.alert('Başarılı', 'Resmi tatil güncellendi');
    },
    onError: (error: any) => {
      Alert.alert('Hata', 'Tatil güncellenemedi');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: officialHolidaysAPI.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['official-holidays'] });
      Alert.alert('Başarılı', 'Resmi tatil silindi');
    },
    onError: (error: any) => {
      Alert.alert('Hata', 'Tatil silinemedi');
    },
  });

  const fetchAutoHolidays = async () => {
    try {
      const response = await officialHolidaysAPI.getAutoHolidays(autoYear);
      setAutoHolidays(response || []);
    } catch (error) {
      setAutoHolidays([]);
    }
  };

  useEffect(() => {
    fetchAutoHolidays();
  }, [autoYear]);

  const handleSubmit = () => {
    if (!holidayData.name || !holidayData.startDate || !holidayData.endDate) {
      Alert.alert('Hata', 'Lütfen tüm alanları doldurun');
      return;
    }

    const start = holidayData.startDate.length === 10 ? holidayData.startDate + 'T09:00' : holidayData.startDate;
    const end = holidayData.endDate.length === 10 ? holidayData.endDate + 'T09:00' : holidayData.endDate;

    if (editMode && selectedHoliday) {
      updateMutation.mutate({
        id: selectedHoliday.id,
        data: { name: holidayData.name, startDate: start, endDate: end },
      });
    } else {
      createMutation.mutate({ name: holidayData.name, startDate: start, endDate: end });
    }
  };

  const handleEdit = (holiday: any) => {
    setSelectedHoliday(holiday);
    setEditMode(true);
    setHolidayData({
      name: holiday.name || holiday.Name || holiday.holiday_name || '',
      startDate: (holiday.startDate || holiday.StartDate || holiday.start_date || '')?.split('T')[0] || '',
      endDate: (holiday.endDate || holiday.EndDate || holiday.end_date || '')?.split('T')[0] || '',
    });
    setShowForm(true);
  };

  const handleDelete = (holiday: any) => {
    const holidayId = holiday.id || holiday.ID || holiday.holiday_id;
    if (!holidayId) {
      Alert.alert('Hata', 'Tatil ID bulunamadı');
      return;
    }
    Alert.alert(
      'Tatil Sil',
      'Bu resmi tatili silmek istediğinize emin misiniz?',
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: 'Sil',
          style: 'destructive',
          onPress: () => deleteMutation.mutate(holidayId),
        },
      ]
    );
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditMode(false);
    setSelectedHoliday(null);
    setHolidayData({ name: '', startDate: '', endDate: '' });
  };

  return (
    <ScrollView 
      style={[styles.container, { backgroundColor: colors.canvas }]}
      contentContainerStyle={{ paddingBottom: spacing.xxl }}
    >
      <View style={[styles.header, { backgroundColor: colors.primary }]}>
        <Text style={styles.headerTitle}>Resmi Tatiller</Text>
        <Text style={styles.headerSubtitle}>Resmi tatil yönetimi</Text>
      </View>

      <View style={[styles.autoHolidaysContainer, { paddingHorizontal: spacing.lg }]}>
        <Card style={styles.card}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Otomatik Tatiller ({autoYear})</Text>
            <TouchableOpacity
              onPress={fetchAutoHolidays}
              activeOpacity={0.6}
              style={[styles.refreshButton, { backgroundColor: `${colors.info}20`, borderRadius: borderRadius.lg }]}
            >
              <Text style={[styles.refreshButtonText, { color: colors.info }]}>Yenile</Text>
            </TouchableOpacity>
          </View>

          {autoHolidays.length > 0 ? (
            autoHolidays.map((holiday: any, index: number) => (
              <View key={index} style={styles.autoHolidayCard}>
                <Text style={[styles.autoHolidayName, { color: colors.text }]}>{holiday.localName || holiday.name || holiday.local_name || 'İsimsiz Tatil'}</Text>
                <Text style={[styles.autoHolidayDate, { color: colors.textSecondary }]}>{formatDate(holiday.date || holiday.Date || holiday.holiday_date || '-')}</Text>
                {holiday.description && (
                  <Text style={[styles.autoHolidayDescription, { color: colors.textSecondary }]}>{holiday.description}</Text>
                )}
              </View>
            ))
          ) : (
            <View style={styles.autoHolidayEmpty}>
              <Text style={[styles.autoHolidayEmptyText, { color: colors.textSecondary }]}>Otomatik tatil getirilmek için yıla tıklayın</Text>
            </View>
          )}
        </Card>
      </View>

      <View style={[styles.listHeaderContainer, { paddingHorizontal: spacing.lg }]}>
        <View style={styles.listHeader}>
          <Text style={[styles.listTitle, { color: colors.text }]}>Tatil Listesi</Text>
          <TouchableOpacity
            onPress={() => setShowForm(true)}
            activeOpacity={0.6}
            style={[styles.addButton, { backgroundColor: colors.primary, borderRadius: borderRadius.lg }]}
          >
            <MaterialIcons name="add" size={20} color="white" />
          </TouchableOpacity>
        </View>
      </View>

      {showForm && (
        <View style={[styles.formContainer, { paddingHorizontal: spacing.lg }]}>
          <Card shadow="lg">
            <Text style={[styles.formTitle, { color: colors.text }]}>
              {editMode ? 'Tatil Güncelle' : 'Yeni Tatil'}
            </Text>
            <Input
              label="Tatil Adı"
              value={holidayData.name}
              onChangeText={(text) => setHolidayData({ ...holidayData, name: text })}
              icon="event"
              style={{ marginBottom: spacing.md }}
            />
            <Input
              label="Başlangıç Tarihi"
              value={holidayData.startDate}
              onChangeText={(text) => setHolidayData({ ...holidayData, startDate: text })}
              icon="event"
              style={{ marginBottom: spacing.md }}
            />
            <Input
              label="Bitiş Tarihi"
              value={holidayData.endDate}
              onChangeText={(text) => setHolidayData({ ...holidayData, endDate: text })}
              icon="event"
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

      <View style={[styles.holidayListContainer, { paddingHorizontal: spacing.lg }]}>
        {isLoading ? (
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>Yükleniyor...</Text>
          </View>
        ) : holidays?.length > 0 ? (
          holidays.map((holiday: any, index: number) => (
            <Card key={holiday.id || index} shadow="sm">
              <View style={styles.holidayRow}>
                <View style={styles.holidayInfo}>
                  <View style={[styles.holidayIcon, { backgroundColor: `${colors.error}20`, borderRadius: borderRadius.round }]}>
                    <MaterialIcons name="event" size={20} color={colors.error} />
                  </View>
                  <View style={styles.holidayDetails}>
                    <Text style={[styles.holidayName, { color: colors.text }]}>{holiday.name || holiday.Name || holiday.holiday_name || 'İsimsiz Tatil'}</Text>
                    <Text style={[styles.holidayDates, { color: colors.textSecondary }]}>
                      {formatDate(holiday.startDate || holiday.StartDate || holiday.start_date || '-')} - {formatDate(holiday.endDate || holiday.EndDate || holiday.end_date || '-')}
                    </Text>
                  </View>
                </View>
                <View style={styles.holidayActions}>
                  <TouchableOpacity onPress={() => handleEdit(holiday)} activeOpacity={0.6}>
                    <MaterialIcons name="edit" size={20} color={colors.info} />
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => handleDelete(holiday)} activeOpacity={0.6}>
                    <MaterialIcons name="delete" size={20} color={colors.error} />
                  </TouchableOpacity>
                </View>
              </View>
            </Card>
          ))
        ) : (
          <View style={styles.emptyContainer}>
            <MaterialIcons name="event-note" size={64} color={colors.border} />
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>Tatil bulunamadı</Text>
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
  headerTitle: {
    color: 'white',
    fontSize: 20,
    fontWeight: 'bold',
  },
  headerSubtitle: {
    color: 'rgba(255, 255, 255, 0.8)',
    marginTop: 4,
  },
  autoHolidaysContainer: {
    marginTop: -16,
  },
  card: {},
  sectionTitle: {},
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  refreshButton: {
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  refreshButtonText: {
    fontWeight: '600',
  },
  autoHolidayCard: {
    padding: 12,
    marginBottom: 8,
  },
  autoHolidayName: {
    fontWeight: '600',
  },
  autoHolidayDate: {
    fontSize: 14,
  },
  autoHolidayDescription: {
    fontSize: 12,
    marginTop: 4,
  },
  autoHolidayEmpty: {
    paddingVertical: 16,
    alignItems: 'center',
  },
  autoHolidayEmptyText: {},
  listHeaderContainer: {
    marginTop: 24,
  },
  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  listTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  addButton: {
    padding: 8,
  },
  formContainer: {
    marginBottom: 12,
  },
  formTitle: {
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
  holidayListContainer: {
    marginBottom: 24,
  },
  loadingContainer: {
    paddingVertical: 32,
    alignItems: 'center',
  },
  loadingText: {},
  holidayRow: {},
  holidayHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  holidayInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  holidayIcon: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  holidayDetails: {
    marginLeft: 12,
  },
  holidayName: {
    fontWeight: '600',
  },
  holidayDates: {
    fontSize: 14,
  },
  holidayActions: {
    flexDirection: 'row',
    gap: 8,
  },
  emptyContainer: {
    paddingVertical: 48,
    alignItems: 'center',
  },
  emptyText: {
    marginTop: 16,
    fontSize: 18,
  },
});
