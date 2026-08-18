import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { MaterialIcons } from '@expo/vector-icons';
import { Card, Button, Input } from '@/components/ui';
import { api } from '@/services/api';
import { useTheme } from '@/components/ui/ThemeProvider';

export default function HealthSafetyScreen() {
  const queryClient = useQueryClient();
  const { colors, spacing, borderRadius } = useTheme();
  
  const [showForm, setShowForm] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<any>(null);
  const [formData, setFormData] = useState({
    type: '',
    description: '',
    severity: 'low',
    reportedBy: '',
    date: '',
    status: 'open',
  });

  const { data: records, isLoading } = useQuery({
    queryKey: ['health-safety'],
    queryFn: () => api.get('/api/health-safety'),
  });

  const createMutation = useMutation({
    mutationFn: (data: any) => api.post('/api/health-safety', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['health-safety'] });
      setShowForm(false);
      resetForm();
      Alert.alert('Başarılı', 'Kayıt eklendi');
    },
    onError: (error: any) => {
      Alert.alert('Hata', error.message || 'Kayıt eklenemedi');
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => 
      api.put(`/health-safety/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['health-safety'] });
      setShowForm(false);
      setEditMode(false);
      setSelectedRecord(null);
      resetForm();
      Alert.alert('Başarılı', 'Kayıt güncellendi');
    },
    onError: (error: any) => {
      Alert.alert('Hata', error.message || 'Kayıt güncellenemedi');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/health-safety/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['health-safety'] });
      Alert.alert('Başarılı', 'Kayıt silindi');
    },
    onError: (error: any) => {
      Alert.alert('Hata', error.message || 'Kayıt silinemedi');
    },
  });

  const resetForm = () => {
    setFormData({
      type: '',
      description: '',
      severity: 'low',
      reportedBy: '',
      date: '',
      status: 'open',
    });
  };

  const handleSubmit = () => {
    if (!formData.type || !formData.description) {
      Alert.alert('Hata', 'Lütfen gerekli alanları doldurun');
      return;
    }

    if (editMode && selectedRecord) {
      updateMutation.mutate({ id: selectedRecord.ID, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleEdit = (record: any) => {
    setSelectedRecord(record);
    setEditMode(true);
    setFormData({
      type: record.Type,
      description: record.Description,
      severity: record.Severity,
      reportedBy: record.ReportedBy,
      date: record.Date,
      status: record.Status,
    });
    setShowForm(true);
  };

  const handleDelete = (record: any) => {
    Alert.alert(
      'Kayıt Sil',
      'Bu kaydı silmek istediğinize emin misiniz?',
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: 'Sil',
          style: 'destructive',
          onPress: () => deleteMutation.mutate(record.ID),
        },
      ]
    );
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditMode(false);
    setSelectedRecord(null);
    resetForm();
  };

  const getTypeIcon = (type: string) => {
    if (!type) return 'health-and-safety';
    switch (type.toLowerCase()) {
      case 'accident':
        return 'warning';
      case 'incident':
        return 'error';
      case 'hazard':
        return 'report-problem';
      case 'inspection':
        return 'fact-check';
      default:
        return 'health-and-safety';
    }
  };

  const getSeverityColor = (severity: string) => {
    if (!severity) return colors.textSecondary;
    switch (severity.toLowerCase()) {
      case 'low':
        return colors.success;
      case 'medium':
        return colors.warning;
      case 'high':
        return colors.error;
      case 'critical':
        return colors.warning;
      default:
        return colors.textSecondary;
    }
  };

  const getStatusColor = (status: string) => {
    if (!status) return colors.textSecondary;
    switch (status.toLowerCase()) {
      case 'open':
        return colors.error;
      case 'in-progress':
        return colors.warning;
      case 'resolved':
        return colors.success;
      case 'closed':
        return colors.textSecondary;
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
            <Text style={styles.headerTitle}>Sağlık ve Güvenlik</Text>
            <Text style={styles.headerSubtitle}>İş sağlığı ve güvenliği kayıtları</Text>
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
              label="Tür"
              value={formData.type}
              onChangeText={(text: string) => setFormData({ ...formData, type: text })}
              icon="category"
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
              label="Önem Derecesi"
              value={formData.severity}
              onChangeText={(text: string) => setFormData({ ...formData, severity: text })}
              icon="priority-high"
              style={{ marginBottom: spacing.md }}
            />
            <Input
              label="Bildiren"
              value={formData.reportedBy}
              onChangeText={(text: string) => setFormData({ ...formData, reportedBy: text })}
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
          Kayıtlar ({records?.length || 0})
        </Text>

        {isLoading ? (
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>Yükleniyor...</Text>
          </View>
        ) : records?.length > 0 ? (
          records.map((record: any, index: number) => (
            <Card key={record.ID || index} shadow="sm">
              <View style={styles.recordHeader}>
                <View style={styles.recordInfo}>
                  <View style={[styles.recordIcon, { backgroundColor: `${colors.error}20`, borderRadius: borderRadius.round }]}>
                    <MaterialIcons
                      name={getTypeIcon(record.Type)}
                      size={20}
                      color={colors.error}
                    />
                  </View>
                  <View style={styles.recordDetails}>
                    <Text style={[styles.recordType, { color: colors.text }]}>{record.Type || record.type || record.record_type || '-'}</Text>
                    <Text style={[styles.recordDescription, { color: colors.textSecondary }]} numberOfLines={1}>
                      {record.Description || record.description || record.desc || '-'}
                    </Text>
                    <View style={styles.recordBadges}>
                      <View
                        style={[styles.badge, { backgroundColor: `${getSeverityColor(record.Severity || record.severity || record.risk_level)}20`, borderRadius: borderRadius.round }]}
                      >
                        <Text
                          style={[styles.badgeText, { color: getSeverityColor(record.Severity || record.severity || record.risk_level) }]}
                        >
                          {record.Severity || record.severity || record.risk_level || '-'}
                        </Text>
                      </View>
                      <View
                        style={[styles.badge, { backgroundColor: `${getStatusColor(record.Status || record.status || record.record_status)}20`, borderRadius: borderRadius.round }]}
                      >
                        <Text
                          style={[styles.badgeText, { color: getStatusColor(record.Status || record.status || record.record_status) }]}
                        >
                          {record.Status || record.status || record.record_status || '-'}
                        </Text>
                      </View>
                    </View>
                  </View>
                </View>
                <View style={styles.recordActions}>
                  <TouchableOpacity onPress={() => handleEdit(record)} activeOpacity={0.6}>
                    <MaterialIcons name="edit" size={20} color={colors.info} />
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => handleDelete(record)} activeOpacity={0.6}>
                    <MaterialIcons name="delete" size={20} color={colors.error} />
                  </TouchableOpacity>
                </View>
              </View>
            </Card>
          ))
        ) : (
          <View style={styles.emptyContainer}>
            <MaterialIcons name="health-and-safety" size={64} color={colors.border} />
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
  recordHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  recordInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  recordIcon: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  recordDetails: {
    marginLeft: 12,
    flex: 1,
  },
  recordType: {
    fontWeight: '600',
  },
  recordDescription: {
    fontSize: 14,
  },
  recordBadges: {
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
  recordActions: {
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
