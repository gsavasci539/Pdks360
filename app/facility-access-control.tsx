import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { MaterialIcons } from '@expo/vector-icons';
import { Card, Button, Input } from '@/components/ui';
import { api } from '@/services/api';
import { useTheme } from '@/components/ui/ThemeProvider';

export default function FacilityAccessControlScreen() {
  const queryClient = useQueryClient();
  const { colors, spacing, borderRadius } = useTheme();
  
  const [showForm, setShowForm] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [selectedAccess, setSelectedAccess] = useState<any>(null);
  const [formData, setFormData] = useState({
    employeeId: '',
    facilityId: '',
    accessLevel: 'basic',
    validFrom: '',
    validUntil: '',
    status: 'active',
  });

  const { data: accessRecords, isLoading } = useQuery({
    queryKey: ['facility-access'],
    queryFn: () => api.get('/api/facility-access'),
  });

  const createMutation = useMutation({
    mutationFn: (data: any) => api.post('/api/facility-access', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['facility-access'] });
      setShowForm(false);
      resetForm();
      Alert.alert('Başarılı', 'Erişim izni eklendi');
    },
    onError: (error: any) => {
      Alert.alert('Hata', error.message || 'İzin eklenemedi');
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => 
      api.put(`/facility-access/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['facility-access'] });
      setShowForm(false);
      setEditMode(false);
      setSelectedAccess(null);
      resetForm();
      Alert.alert('Başarılı', 'Erişim izni güncellendi');
    },
    onError: (error: any) => {
      Alert.alert('Hata', error.message || 'İzin güncellenemedi');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/facility-access/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['facility-access'] });
      Alert.alert('Başarılı', 'Erişim izni silindi');
    },
    onError: (error: any) => {
      Alert.alert('Hata', error.message || 'İzin silinemedi');
    },
  });

  const resetForm = () => {
    setFormData({
      employeeId: '',
      facilityId: '',
      accessLevel: 'basic',
      validFrom: '',
      validUntil: '',
      status: 'active',
    });
  };

  const handleSubmit = () => {
    if (!formData.employeeId || !formData.facilityId) {
      Alert.alert('Hata', 'Lütfen gerekli alanları doldurun');
      return;
    }

    if (editMode && selectedAccess) {
      updateMutation.mutate({ id: selectedAccess.ID, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleEdit = (access: any) => {
    setSelectedAccess(access);
    setEditMode(true);
    setFormData({
      employeeId: access.EmployeeId,
      facilityId: access.FacilityId,
      accessLevel: access.AccessLevel,
      validFrom: access.ValidFrom,
      validUntil: access.ValidUntil,
      status: access.Status,
    });
    setShowForm(true);
  };

  const handleDelete = (access: any) => {
    Alert.alert(
      'İzin Sil',
      'Bu erişim iznini silmek istediğinize emin misiniz?',
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: 'Sil',
          style: 'destructive',
          onPress: () => deleteMutation.mutate(access.ID),
        },
      ]
    );
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditMode(false);
    setSelectedAccess(null);
    resetForm();
  };

  const getAccessLevelColor = (level: string) => {
    if (!level) return colors.textSecondary;
    switch (level.toLowerCase()) {
      case 'basic':
        return colors.success;
      case 'intermediate':
        return colors.info;
      case 'advanced':
        return colors.warning;
      case 'admin':
        return colors.error;
      default:
        return colors.textSecondary;
    }
  };

  const getStatusColor = (status: string) => {
    if (!status) return colors.textSecondary;
    switch (status.toLowerCase()) {
      case 'active':
        return colors.success;
      case 'inactive':
        return colors.error;
      case 'expired':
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
            <Text style={styles.headerTitle}>Tesis Erişim Kontrolü</Text>
            <Text style={styles.headerSubtitle}>Erişim izin yönetimi</Text>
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
              {editMode ? 'İzin Güncelle' : 'Yeni İzin'}
            </Text>
            <Input
              label="Personel ID"
              value={formData.employeeId}
              onChangeText={(text: string) => setFormData({ ...formData, employeeId: text })}
              icon="person"
              style={{ marginBottom: spacing.md }}
            />
            <Input
              label="Tesis ID"
              value={formData.facilityId}
              onChangeText={(text: string) => setFormData({ ...formData, facilityId: text })}
              icon="business"
              style={{ marginBottom: spacing.md }}
            />
            <Input
              label="Erişim Seviyesi"
              value={formData.accessLevel}
              onChangeText={(text: string) => setFormData({ ...formData, accessLevel: text })}
              icon="security"
              style={{ marginBottom: spacing.md }}
            />
            <Input
              label="Geçerlilik Başlangıç"
              value={formData.validFrom}
              onChangeText={(text: string) => setFormData({ ...formData, validFrom: text })}
              icon="calendar-today"
              style={{ marginBottom: spacing.md }}
            />
            <Input
              label="Geçerlilik Bitiş"
              value={formData.validUntil}
              onChangeText={(text: string) => setFormData({ ...formData, validUntil: text })}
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

      <View style={[styles.listContainer, { paddingHorizontal: spacing.lg }]}>
        <Text style={[styles.listTitle, { color: colors.text }]}>
          Erişim İzinleri ({accessRecords?.length || 0})
        </Text>

        {isLoading ? (
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>Yükleniyor...</Text>
          </View>
        ) : accessRecords?.length > 0 ? (
          accessRecords.map((access: any, index: number) => (
            <Card key={access.ID || index} shadow="sm">
              <View style={styles.accessHeader}>
                <View style={styles.accessInfo}>
                  <View style={[styles.accessIcon, { backgroundColor: `${colors.success}20`, borderRadius: borderRadius.round }]}>
                    <MaterialIcons name="security" size={20} color={colors.success} />
                  </View>
                  <View style={styles.accessDetails}>
                    <Text style={[styles.accessName, { color: colors.text }]}>
                      {access.EmployeeName || access.employee_name || access.EmployeeId || access.employee_id || 'Bilinmeyen Personel'}
                    </Text>
                    <Text style={[styles.accessFacility, { color: colors.textSecondary }]}>{access.FacilityName || access.facility_name || access.facility || '-'}</Text>
                    <View style={styles.badges}>
                      <View
                        style={[styles.badge, { backgroundColor: `${getAccessLevelColor(access.AccessLevel || access.access_level || access.level)}20`, borderRadius: borderRadius.round }]}
                      >
                        <Text
                          style={[styles.badgeText, { color: getAccessLevelColor(access.AccessLevel || access.access_level || access.level) }]}
                        >
                          {access.AccessLevel || access.access_level || access.level || '-'}
                        </Text>
                      </View>
                      <View
                        style={[styles.badge, { backgroundColor: `${getStatusColor(access.Status || access.status || access.access_status)}20`, borderRadius: borderRadius.round }]}
                      >
                        <Text
                          style={[styles.badgeText, { color: getStatusColor(access.Status || access.status || access.access_status) }]}
                        >
                          {access.Status || access.status || access.access_status || '-'}
                        </Text>
                      </View>
                    </View>
                  </View>
                </View>
                <View style={styles.accessActions}>
                  <TouchableOpacity onPress={() => handleEdit(access)} activeOpacity={0.6}>
                    <MaterialIcons name="edit" size={20} color={colors.info} />
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => handleDelete(access)} activeOpacity={0.6}>
                    <MaterialIcons name="delete" size={20} color={colors.error} />
                  </TouchableOpacity>
                </View>
              </View>
            </Card>
          ))
        ) : (
          <View style={styles.emptyContainer}>
            <MaterialIcons name="security" size={64} color={colors.border} />
            <Text style={[styles.emptyTitle, { color: colors.textSecondary }]}>İzin bulunamadı</Text>
            <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>Yeni izin eklemek için + butonuna tıklayın</Text>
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
  accessHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  accessInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  accessIcon: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  accessDetails: {
    marginLeft: 12,
    flex: 1,
  },
  accessName: {
    fontWeight: '600',
  },
  accessFacility: {
    fontSize: 14,
  },
  badges: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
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
  accessActions: {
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
