import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { MaterialIcons } from '@expo/vector-icons';
import { Card, Button, Input } from '@/components/ui';
import { api } from '@/services/api';
import { useTheme } from '@/components/ui/ThemeProvider';

export default function KioskScreen() {
  const queryClient = useQueryClient();
  const { colors, spacing, borderRadius } = useTheme();
  
  const [showForm, setShowForm] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [selectedKiosk, setSelectedKiosk] = useState<any>(null);
  const [formData, setFormData] = useState({
    name: '',
    location: '',
    type: 'attendance',
    status: 'active',
    ipAddress: '',
  });

  const { data: kiosks, isLoading } = useQuery({
    queryKey: ['kiosks'],
    queryFn: () => api.get('/api/kiosks'),
  });

  const createMutation = useMutation({
    mutationFn: (data: any) => api.post('/api/kiosks', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['kiosks'] });
      setShowForm(false);
      resetForm();
      Alert.alert('Başarılı', 'Kiosk eklendi');
    },
    onError: (error: any) => {
      Alert.alert('Hata', error.message || 'Kiosk eklenemedi');
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => 
      api.put(`/kiosks/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['kiosks'] });
      setShowForm(false);
      setEditMode(false);
      setSelectedKiosk(null);
      resetForm();
      Alert.alert('Başarılı', 'Kiosk güncellendi');
    },
    onError: (error: any) => {
      Alert.alert('Hata', error.message || 'Kiosk güncellenemedi');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/kiosks/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['kiosks'] });
      Alert.alert('Başarılı', 'Kiosk silindi');
    },
    onError: (error: any) => {
      Alert.alert('Hata', error.message || 'Kiosk silinemedi');
    },
  });

  const resetForm = () => {
    setFormData({
      name: '',
      location: '',
      type: 'attendance',
      status: 'active',
      ipAddress: '',
    });
  };

  const handleSubmit = () => {
    if (!formData.name || !formData.location) {
      Alert.alert('Hata', 'Lütfen gerekli alanları doldurun');
      return;
    }

    if (editMode && selectedKiosk) {
      updateMutation.mutate({ id: selectedKiosk.ID, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleEdit = (kiosk: any) => {
    setSelectedKiosk(kiosk);
    setEditMode(true);
    setFormData({
      name: kiosk.Name,
      location: kiosk.Location,
      type: kiosk.Type,
      status: kiosk.Status,
      ipAddress: kiosk.IPAddress,
    });
    setShowForm(true);
  };

  const handleDelete = (kiosk: any) => {
    Alert.alert(
      'Kiosk Sil',
      'Bu kiosku silmek istediğinize emin misiniz?',
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: 'Sil',
          style: 'destructive',
          onPress: () => deleteMutation.mutate(kiosk.ID),
        },
      ]
    );
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditMode(false);
    setSelectedKiosk(null);
    resetForm();
  };

  const handleRestart = (kiosk: any) => {
    Alert.alert(
      'Kiosk Yeniden Başlat',
      `${kiosk.Name} kiosku yeniden başlatılacak.`,
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: 'Başlat',
          onPress: () => {
            api.post(`/kiosks/${kiosk.ID}/restart`)
              .then(() => Alert.alert('Başarılı', 'Kiosk yeniden başlatıldı'))
              .catch(() => Alert.alert('Hata', 'İşlem başarısız'));
          },
        },
      ]
    );
  };

  const getTypeIcon = (type: string) => {
    if (!type) return 'tablet-android';
    switch (type.toLowerCase()) {
      case 'attendance':
        return 'touch-app';
      case 'visitor':
        return 'person-add';
      case 'cafeteria':
        return 'restaurant';
      default:
        return 'tablet-android';
    }
  };

  const getStatusColor = (status: string) => {
    if (!status) return colors.textSecondary;
    switch (status.toLowerCase()) {
      case 'active':
        return colors.success;
      case 'inactive':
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
            <Text style={styles.headerTitle}>Kiosk Yönetimi</Text>
            <Text style={styles.headerSubtitle}>Kiosk terminal yönetimi</Text>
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
              {editMode ? 'Kiosk Güncelle' : 'Yeni Kiosk'}
            </Text>
            <Input
              label="Kiosk Adı"
              value={formData.name}
              onChangeText={(text: string) => setFormData({ ...formData, name: text })}
              icon="tablet-android"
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
              label="Kiosk Tipi"
              value={formData.type}
              onChangeText={(text: string) => setFormData({ ...formData, type: text })}
              icon="category"
              style={{ marginBottom: spacing.md }}
            />
            <Input
              label="IP Adresi"
              value={formData.ipAddress}
              onChangeText={(text: string) => setFormData({ ...formData, ipAddress: text })}
              icon="lan"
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
          Kiosk Terminal ({kiosks?.length || 0})
        </Text>

        {isLoading ? (
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>Yükleniyor...</Text>
          </View>
        ) : kiosks?.length > 0 ? (
          kiosks.map((kiosk: any, index: number) => (
            <Card key={kiosk.ID || index} shadow="sm">
              <View style={styles.kioskHeader}>
                <View style={styles.kioskInfo}>
                  <View style={[styles.kioskIcon, { backgroundColor: `${colors.success}20`, borderRadius: borderRadius.round }]}>
                    <MaterialIcons
                      name={getTypeIcon(kiosk.Type)}
                      size={20}
                      color={colors.success}
                    />
                  </View>
                  <View style={styles.kioskDetails}>
                    <Text style={[styles.kioskName, { color: colors.text }]}>{kiosk.Name || kiosk.name || kiosk.kiosk_name || 'İsimsiz Kiosk'}</Text>
                    <Text style={[styles.kioskLocation, { color: colors.textSecondary }]}>{kiosk.Location || kiosk.location || kiosk.loc || '-'}</Text>
                    {(kiosk.IPAddress || kiosk.ip_address || kiosk.ip) && (
                      <View style={styles.kioskMeta}>
                        <MaterialIcons name="lan" size={14} color={colors.border} />
                        <Text style={[styles.kioskMetaText, { color: colors.textSecondary }]}>{kiosk.IPAddress || kiosk.ip_address || kiosk.ip || '-'}</Text>
                      </View>
                    )}
                  </View>
                </View>
                <View style={styles.kioskActions}>
                  <View
                    style={[styles.statusBadge, { backgroundColor: `${getStatusColor(kiosk.Status || kiosk.status)}20`, borderRadius: borderRadius.round }]}
                  >
                    <Text
                      style={[styles.statusBadgeText, { color: getStatusColor(kiosk.Status || kiosk.status) }]}
                    >
                      {kiosk.Status || kiosk.status || '-'}
                    </Text>
                  </View>
                  <TouchableOpacity onPress={() => handleRestart(kiosk)} activeOpacity={0.6}>
                    <MaterialIcons name="refresh" size={20} color={colors.success} />
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => handleEdit(kiosk)} activeOpacity={0.6}>
                    <MaterialIcons name="edit" size={20} color={colors.info} />
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => handleDelete(kiosk)} activeOpacity={0.6}>
                    <MaterialIcons name="delete" size={20} color={colors.error} />
                  </TouchableOpacity>
                </View>
              </View>
            </Card>
          ))
        ) : (
          <View style={styles.emptyContainer}>
            <MaterialIcons name="tablet-android" size={64} color={colors.border} />
            <Text style={[styles.emptyTitle, { color: colors.textSecondary }]}>Kiosk bulunamadı</Text>
            <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>Yeni kiosk eklemek için + butonuna tıklayın</Text>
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
  kioskHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  kioskInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  kioskIcon: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  kioskDetails: {
    marginLeft: 12,
    flex: 1,
  },
  kioskName: {
    fontWeight: '600',
  },
  kioskLocation: {
    fontSize: 14,
  },
  kioskMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  kioskMetaText: {
    fontSize: 12,
    marginLeft: 4,
  },
  kioskActions: {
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
