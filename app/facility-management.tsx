import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { MaterialIcons } from '@expo/vector-icons';
import { Card, Button, Input } from '@/components/ui';
import { api } from '@/services/api';
import { useTheme } from '@/components/ui/ThemeProvider';

export default function FacilityManagementScreen() {
  const queryClient = useQueryClient();
  const { colors, spacing, borderRadius } = useTheme();
  
  const [showForm, setShowForm] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [selectedFacility, setSelectedFacility] = useState<any>(null);
  const [formData, setFormData] = useState({
    name: '',
    type: '',
    capacity: '',
    location: '',
    status: 'active',
    manager: '',
  });

  const { data: facilities, isLoading } = useQuery({
    queryKey: ['facilities'],
    queryFn: () => api.get('/api/facilities'),
  });

  const createMutation = useMutation({
    mutationFn: (data: any) => api.post('/api/facilities', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['facilities'] });
      setShowForm(false);
      resetForm();
      Alert.alert('Başarılı', 'Tesis eklendi');
    },
    onError: (error: any) => {
      Alert.alert('Hata', error.message || 'Tesis eklenemedi');
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => 
      api.put(`/facilities/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['facilities'] });
      setShowForm(false);
      setEditMode(false);
      setSelectedFacility(null);
      resetForm();
      Alert.alert('Başarılı', 'Tesis güncellendi');
    },
    onError: (error: any) => {
      Alert.alert('Hata', error.message || 'Tesis güncellenemedi');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/facilities/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['facilities'] });
      Alert.alert('Başarılı', 'Tesis silindi');
    },
    onError: (error: any) => {
      Alert.alert('Hata', error.message || 'Tesis silinemedi');
    },
  });

  const resetForm = () => {
    setFormData({
      name: '',
      type: '',
      capacity: '',
      location: '',
      status: 'active',
      manager: '',
    });
  };

  const handleSubmit = () => {
    if (!formData.name || !formData.type) {
      Alert.alert('Hata', 'Lütfen gerekli alanları doldurun');
      return;
    }

    if (editMode && selectedFacility) {
      updateMutation.mutate({ id: selectedFacility.ID, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleEdit = (facility: any) => {
    setSelectedFacility(facility);
    setEditMode(true);
    setFormData({
      name: facility.Name,
      type: facility.Type,
      capacity: facility.Capacity,
      location: facility.Location,
      status: facility.Status,
      manager: facility.Manager,
    });
    setShowForm(true);
  };

  const handleDelete = (facility: any) => {
    Alert.alert(
      'Tesis Sil',
      'Bu tesisi silmek istediğinize emin misiniz?',
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: 'Sil',
          style: 'destructive',
          onPress: () => deleteMutation.mutate(facility.ID),
        },
      ]
    );
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditMode(false);
    setSelectedFacility(null);
    resetForm();
  };

  const getFacilityIcon = (type: string) => {
    if (!type) return 'domain';
    switch (type.toLowerCase()) {
      case 'office':
        return 'business';
      case 'meeting':
        return 'meeting-room';
      case 'cafeteria':
        return 'restaurant';
      case 'gym':
        return 'fitness-center';
      case 'parking':
        return 'local-parking';
      default:
        return 'domain';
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
            <Text style={styles.headerTitle}>Tesis Yönetimi</Text>
            <Text style={styles.headerSubtitle}>Tesis ve bina yönetimi</Text>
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
              {editMode ? 'Tesis Güncelle' : 'Yeni Tesis'}
            </Text>
            <Input
              label="Tesis Adı"
              value={formData.name}
              onChangeText={(text: string) => setFormData({ ...formData, name: text })}
              icon="domain"
              style={{ marginBottom: spacing.md }}
            />
            <Input
              label="Tesis Tipi"
              value={formData.type}
              onChangeText={(text: string) => setFormData({ ...formData, type: text })}
              icon="category"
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
              label="Konum"
              value={formData.location}
              onChangeText={(text: string) => setFormData({ ...formData, location: text })}
              icon="location-on"
              style={{ marginBottom: spacing.md }}
            />
            <Input
              label="Yönetici"
              value={formData.manager}
              onChangeText={(text: string) => setFormData({ ...formData, manager: text })}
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
          Tesisler ({facilities?.length || 0})
        </Text>

        {isLoading ? (
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>Yükleniyor...</Text>
          </View>
        ) : facilities?.length > 0 ? (
          facilities.map((facility: any, index: number) => (
            <Card key={facility.ID || index} shadow="sm">
              <View style={styles.facilityHeader}>
                <View style={styles.facilityInfo}>
                  <View style={[styles.facilityIcon, { backgroundColor: `${colors.primary}20`, borderRadius: borderRadius.round }]}>
                    <MaterialIcons
                      name={getFacilityIcon(facility.Type)}
                      size={20}
                      color={colors.primary}
                    />
                  </View>
                  <View style={styles.facilityDetails}>
                    <Text style={[styles.facilityName, { color: colors.text }]}>{facility.Name || facility.name || facility.facility_name || 'İsimsiz Tesis'}</Text>
                    <Text style={[styles.facilityType, { color: colors.textSecondary }]}>{facility.Type || facility.type || facility.facility_type || '-'}</Text>
                    <View style={styles.facilityMeta}>
                      <MaterialIcons name="people" size={14} color={colors.border} />
                      <Text style={[styles.facilityMetaText, { color: colors.textSecondary }]}>
                        Kapasite: {facility.Capacity || facility.capacity || facility.max_capacity || '-'}
                      </Text>
                    </View>
                    {(facility.Location || facility.location) && (
                      <View style={styles.facilityMeta}>
                        <MaterialIcons name="location-on" size={14} color={colors.border} />
                        <Text style={[styles.facilityMetaText, { color: colors.textSecondary }]}>{facility.Location || facility.location || '-'}</Text>
                      </View>
                    )}
                  </View>
                </View>
                <View style={styles.facilityActions}>
                  <View
                    style={[styles.statusBadge, { backgroundColor: `${getStatusColor(facility.Status || facility.status || facility.facility_status)}20`, borderRadius: borderRadius.round }]}
                  >
                    <Text
                      style={[styles.statusBadgeText, { color: getStatusColor(facility.Status || facility.status || facility.facility_status) }]}
                    >
                      {facility.Status || facility.status || facility.facility_status || '-'}
                    </Text>
                  </View>
                  <TouchableOpacity onPress={() => handleEdit(facility)} activeOpacity={0.6}>
                    <MaterialIcons name="edit" size={20} color={colors.info} />
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => handleDelete(facility)} activeOpacity={0.6}>
                    <MaterialIcons name="delete" size={20} color={colors.error} />
                  </TouchableOpacity>
                </View>
              </View>
            </Card>
          ))
        ) : (
          <View style={styles.emptyContainer}>
            <MaterialIcons name="domain" size={64} color={colors.border} />
            <Text style={[styles.emptyTitle, { color: colors.textSecondary }]}>Tesis bulunamadı</Text>
            <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>Yeni tesis eklemek için + butonuna tıklayın</Text>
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
  facilityHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  facilityInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  facilityIcon: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  facilityDetails: {
    marginLeft: 12,
    flex: 1,
  },
  facilityName: {
    fontWeight: '600',
  },
  facilityType: {
    fontSize: 14,
  },
  facilityMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  facilityMetaText: {
    fontSize: 12,
    marginLeft: 4,
  },
  facilityActions: {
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
