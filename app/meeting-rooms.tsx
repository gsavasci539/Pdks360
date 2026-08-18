import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { MaterialIcons } from '@expo/vector-icons';
import { Card, Button, Input } from '@/components/ui';
import { api } from '@/services/api';
import { useTheme } from '@/components/ui/ThemeProvider';

export default function MeetingRoomsScreen() {
  const queryClient = useQueryClient();
  const { colors, spacing, borderRadius } = useTheme();
  
  const [showForm, setShowForm] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState<any>(null);
  const [formData, setFormData] = useState({
    name: '',
    capacity: '',
    floor: '',
    equipment: '',
    status: 'available',
  });

  const { data: rooms, isLoading } = useQuery({
    queryKey: ['meeting-rooms'],
    queryFn: () => api.get('/api/meeting-rooms'),
  });

  const createMutation = useMutation({
    mutationFn: (data: any) => api.post('/api/meeting-rooms', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['meeting-rooms'] });
      setShowForm(false);
      resetForm();
      Alert.alert('Başarılı', 'Toplantı odası eklendi');
    },
    onError: (error: any) => {
      Alert.alert('Hata', error.message || 'Toplantı odası eklenemedi');
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => 
      api.put(`/api/meeting-rooms/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['meeting-rooms'] });
      setShowForm(false);
      setEditMode(false);
      setSelectedRoom(null);
      resetForm();
      Alert.alert('Başarılı', 'Toplantı odası güncellendi');
    },
    onError: (error: any) => {
      Alert.alert('Hata', error.message || 'Toplantı odası güncellenemedi');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/api/meeting-rooms/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['meeting-rooms'] });
      Alert.alert('Başarılı', 'Toplantı odası silindi');
    },
    onError: (error: any) => {
      Alert.alert('Hata', error.message || 'Toplantı odası silinemedi');
    },
  });

  const resetForm = () => {
    setFormData({
      name: '',
      capacity: '',
      floor: '',
      equipment: '',
      status: 'available',
    });
  };

  const handleSubmit = () => {
    if (!formData.name || !formData.capacity) {
      Alert.alert('Hata', 'Lütfen gerekli alanları doldurun');
      return;
    }

    if (editMode && selectedRoom) {
      updateMutation.mutate({ id: selectedRoom.ID, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleEdit = (room: any) => {
    setSelectedRoom(room);
    setEditMode(true);
    setFormData({
      name: room.Name,
      capacity: room.Capacity,
      floor: room.Floor,
      equipment: room.Equipment,
      status: room.Status,
    });
    setShowForm(true);
  };

  const handleDelete = (room: any) => {
    Alert.alert(
      'Oda Sil',
      'Bu toplantı odasını silmek istediğinize emin misiniz?',
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: 'Sil',
          style: 'destructive',
          onPress: () => deleteMutation.mutate(room.ID),
        },
      ]
    );
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditMode(false);
    setSelectedRoom(null);
    resetForm();
  };

  const getStatusColor = (status: string) => {
    if (!status) return colors.textSecondary;
    switch (status.toLowerCase()) {
      case 'available':
        return colors.success;
      case 'occupied':
        return colors.error;
      case 'maintenance':
        return colors.warning;
      default:
        return colors.textSecondary;
    }
  };

  return (
    <ScrollView 
      style={[styles.container, { backgroundColor: colors.canvas }]}
      contentContainerStyle={{ paddingBottom: spacing.xxl }}
    >
      <View style={[styles.header, { backgroundColor: colors.primary }]}>
        <View style={styles.headerContent}>
          <View>
            <Text style={styles.headerTitle}>Toplantı Odaları</Text>
            <Text style={styles.headerSubtitle}>Toplantı odası yönetimi</Text>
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
              {editMode ? 'Oda Güncelle' : 'Yeni Oda'}
            </Text>
            <Input
              label="Oda Adı"
              value={formData.name}
              onChangeText={(text: string) => setFormData({ ...formData, name: text })}
              icon="meeting-room"
              style={{ marginBottom: spacing.md }}
            />
            <Input
              label="Kapasite"
              value={formData.capacity}
              onChangeText={(text: string) => setFormData({ ...formData, capacity: text })}
              icon="people"
              style={{ marginBottom: spacing.md }}
            />
            <Input
              label="Kat"
              value={formData.floor}
              onChangeText={(text: string) => setFormData({ ...formData, floor: text })}
              icon="layers"
              style={{ marginBottom: spacing.md }}
            />
            <Input
              label="Ekipman"
              value={formData.equipment}
              onChangeText={(text: string) => setFormData({ ...formData, equipment: text })}
              icon="devices"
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
          Toplantı Odaları ({rooms?.length || 0})
        </Text>

        {isLoading ? (
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>Yükleniyor...</Text>
          </View>
        ) : rooms?.length > 0 ? (
          rooms.map((room: any, index: number) => (
            <Card key={room.ID || index} shadow="sm">
              <View style={styles.roomHeader}>
                <View style={styles.roomInfo}>
                  <View style={[styles.roomIcon, { backgroundColor: `${colors.primary}20`, borderRadius: borderRadius.round }]}>
                    <MaterialIcons name="meeting-room" size={20} color={colors.primary} />
                  </View>
                  <View style={styles.roomDetails}>
                    <Text style={[styles.roomName, { color: colors.text }]}>{room.Name || room.name || room.room_name || 'İsimsiz Oda'}</Text>
                    <View style={styles.roomMeta}>
                      <MaterialIcons name="people" size={14} color={colors.border} />
                      <Text style={[styles.roomMetaText, { color: colors.textSecondary }]}>
                        {room.Capacity || room.capacity || room.max_capacity || 0} kişi
                      </Text>
                    </View>
                    {(room.Floor || room.floor) && (
                      <View style={styles.roomMeta}>
                        <MaterialIcons name="layers" size={14} color={colors.border} />
                        <Text style={[styles.roomMetaText, { color: colors.textSecondary }]}>{room.Floor || room.floor || 0}. Kat</Text>
                      </View>
                    )}
                    {(room.Equipment || room.equipment) && (
                      <Text style={[styles.roomEquipment, { color: colors.textSecondary }]} numberOfLines={1}>
                        {room.Equipment || room.equipment || '-'}
                      </Text>
                    )}
                  </View>
                </View>
                <View style={styles.roomActions}>
                  <View
                    style={[styles.statusBadge, { backgroundColor: `${getStatusColor(room.Status || room.status)}20`, borderRadius: borderRadius.round }]}
                  >
                    <Text
                      style={[styles.statusBadgeText, { color: getStatusColor(room.Status || room.status) }]}
                    >
                      {room.Status || room.status || '-'}
                    </Text>
                  </View>
                  <TouchableOpacity onPress={() => handleEdit(room)} activeOpacity={0.6}>
                    <MaterialIcons name="edit" size={20} color={colors.info} />
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => handleDelete(room)} activeOpacity={0.6}>
                    <MaterialIcons name="delete" size={20} color={colors.error} />
                  </TouchableOpacity>
                </View>
              </View>
            </Card>
          ))
        ) : (
          <View style={styles.emptyContainer}>
            <MaterialIcons name="meeting-room" size={64} color={colors.border} />
            <Text style={[styles.emptyTitle, { color: colors.textSecondary }]}>Oda bulunamadı</Text>
            <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>Yeni oda eklemek için + butonuna tıklayın</Text>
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
  roomHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  roomInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  roomIcon: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  roomDetails: {
    marginLeft: 12,
    flex: 1,
  },
  roomName: {
    fontWeight: '600',
  },
  roomMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  roomMetaText: {
    fontSize: 14,
    marginLeft: 4,
  },
  roomEquipment: {
    fontSize: 12,
    marginTop: 4,
  },
  roomActions: {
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
