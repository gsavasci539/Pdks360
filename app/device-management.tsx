import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { MaterialIcons } from '@expo/vector-icons';
import { Card, Button, Input } from '@/components/ui';
import { api } from '@/services/api';
import { useTheme } from '@/components/ui/ThemeProvider';

export default function DeviceManagementScreen() {
  const queryClient = useQueryClient();
  const { colors, spacing, borderRadius } = useTheme();
  
  const [showForm, setShowForm] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [selectedDevice, setSelectedDevice] = useState<any>(null);
  const [formData, setFormData] = useState({
    name: '',
    type: '',
    serialNumber: '',
    location: '',
    status: 'active',
    lastMaintenance: '',
  });

  const { data: devices, isLoading } = useQuery({
    queryKey: ['devices'],
    queryFn: () => api.get('/api/devices'),
  });

  const createMutation = useMutation({
    mutationFn: (data: any) => api.post('/api/devices', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['devices'] });
      setShowForm(false);
      resetForm();
      Alert.alert('Başarılı', 'Cihaz eklendi');
    },
    onError: (error: any) => {
      Alert.alert('Hata', error.message || 'Cihaz eklenemedi');
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => 
      api.put(`/devices/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['devices'] });
      setShowForm(false);
      setEditMode(false);
      setSelectedDevice(null);
      resetForm();
      Alert.alert('Başarılı', 'Cihaz güncellendi');
    },
    onError: (error: any) => {
      Alert.alert('Hata', error.message || 'Cihaz güncellenemedi');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/devices/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['devices'] });
      Alert.alert('Başarılı', 'Cihaz silindi');
    },
    onError: (error: any) => {
      Alert.alert('Hata', error.message || 'Cihaz silinemedi');
    },
  });

  const resetForm = () => {
    setFormData({
      name: '',
      type: '',
      serialNumber: '',
      location: '',
      status: 'active',
      lastMaintenance: '',
    });
  };

  const handleSubmit = () => {
    if (!formData.name || !formData.type || !formData.serialNumber) {
      Alert.alert('Hata', 'Lütfen gerekli alanları doldurun');
      return;
    }

    if (editMode && selectedDevice) {
      updateMutation.mutate({ id: selectedDevice.ID, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleEdit = (device: any) => {
    setSelectedDevice(device);
    setEditMode(true);
    setFormData({
      name: device.Name,
      type: device.Type,
      serialNumber: device.SerialNumber,
      location: device.Location,
      status: device.Status,
      lastMaintenance: device.LastMaintenance,
    });
    setShowForm(true);
  };

  const handleDelete = (device: any) => {
    Alert.alert(
      'Cihaz Sil',
      'Bu cihazı silmek istediğinize emin misiniz?',
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: 'Sil',
          style: 'destructive',
          onPress: () => deleteMutation.mutate(device.ID),
        },
      ]
    );
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditMode(false);
    setSelectedDevice(null);
    resetForm();
  };

  const getDeviceIcon = (type: string) => {
    if (!type) return 'devices';
    switch (type.toLowerCase()) {
      case 'rfid':
        return 'nfc';
      case 'kiosk':
        return 'touch-app';
      case 'camera':
        return 'videocam';
      case 'printer':
        return 'print';
      default:
        return 'devices';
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
            <Text style={styles.headerTitle}>Cihaz Yönetimi</Text>
            <Text style={styles.headerSubtitle}>Sistem cihazları</Text>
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
              {editMode ? 'Cihaz Güncelle' : 'Yeni Cihaz'}
            </Text>
            <Input
              label="Cihaz Adı"
              value={formData.name}
              onChangeText={(text: string) => setFormData({ ...formData, name: text })}
              icon="devices"
              style={{ marginBottom: spacing.md }}
            />
            <Input
              label="Cihaz Tipi"
              value={formData.type}
              onChangeText={(text: string) => setFormData({ ...formData, type: text })}
              icon="category"
              style={{ marginBottom: spacing.md }}
            />
            <Input
              label="Seri Numarası"
              value={formData.serialNumber}
              onChangeText={(text: string) => setFormData({ ...formData, serialNumber: text })}
              icon="tag"
              style={{ marginBottom: spacing.md }}
            />
            <Input
              label="Konum"
              value={formData.location}
              onChangeText={(text: string) => setFormData({ ...formData, location: text })}
              icon="location-on"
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
          Cihazlar ({devices?.length || 0})
        </Text>

        {isLoading ? (
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>Yükleniyor...</Text>
          </View>
        ) : devices?.length > 0 ? (
          devices.map((device: any, index: number) => (
            <Card key={device.ID || index} shadow="sm">
              <View style={styles.deviceRow}>
                <View style={styles.deviceInfo}>
                  <View style={[styles.deviceIcon, { backgroundColor: `${colors.info}20`, borderRadius: borderRadius.round }]}>
                    <MaterialIcons
                      name={getDeviceIcon(device.Type)}
                      size={20}
                      color={colors.info}
                    />
                  </View>
                  <View style={styles.deviceDetails}>
                    <Text style={[styles.deviceName, { color: colors.text }]}>{device.Name || device.name || device.device_name || 'İsimsiz Cihaz'}</Text>
                    <Text style={[styles.deviceType, { color: colors.textSecondary }]}>{device.Type || device.type || device.device_type || '-'}</Text>
                    <Text style={[styles.deviceSerial, { color: colors.textSecondary }]}>
                      {device.SerialNumber || device.serial_number || device.serial || '-'} - {device.Location || device.location || device.loc || '-'}
                    </Text>
                  </View>
                </View>
                <View style={styles.deviceActions}>
                  <View
                    style={[
                      styles.statusBadge,
                      { backgroundColor: `${getStatusColor(device.Status || device.status || device.device_status)}20`, borderRadius: borderRadius.round }
                    ]}
                  >
                    <Text
                      style={[
                        styles.statusText,
                        { color: getStatusColor(device.Status || device.status || device.device_status) }
                      ]}
                    >
                      {device.Status || device.status || device.device_status || '-'}
                    </Text>
                  </View>
                  <TouchableOpacity onPress={() => handleEdit(device)} activeOpacity={0.6}>
                    <MaterialIcons name="edit" size={20} color={colors.info} />
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => handleDelete(device)} activeOpacity={0.6}>
                    <MaterialIcons name="delete" size={20} color={colors.error} />
                  </TouchableOpacity>
                </View>
              </View>
            </Card>
          ))
        ) : (
          <View style={styles.emptyContainer}>
            <MaterialIcons name="devices" size={64} color={colors.border} />
            <Text style={[styles.emptyTitle, { color: colors.textSecondary }]}>Cihaz bulunamadı</Text>
            <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>Yeni cihaz eklemek için + butonuna tıklayın</Text>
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
  deviceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  deviceInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  deviceIcon: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deviceDetails: {
    marginLeft: 12,
    flex: 1,
  },
  deviceName: {
    fontWeight: '600',
  },
  deviceType: {
    fontSize: 14,
  },
  deviceSerial: {
    fontSize: 12,
    marginTop: 4,
  },
  deviceActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  statusText: {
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
