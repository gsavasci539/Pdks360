import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { MaterialIcons } from '@expo/vector-icons';
import { Card, Button, Input } from '@/components/ui';
import { api } from '@/services/api';
import { useTheme } from '@/components/ui/ThemeProvider';

export default function IntegrationsScreen() {
  const queryClient = useQueryClient();
  const { colors, spacing, borderRadius } = useTheme();
  
  const [showForm, setShowForm] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [selectedIntegration, setSelectedIntegration] = useState<any>(null);
  const [formData, setFormData] = useState({
    name: '',
    type: '',
    apiKey: '',
    endpoint: '',
    status: 'active',
  });

  const { data: integrations, isLoading } = useQuery({
    queryKey: ['integrations'],
    queryFn: () => api.get('/api/integrations'),
  });

  const createMutation = useMutation({
    mutationFn: (data: any) => api.post('/api/integrations', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['integrations'] });
      setShowForm(false);
      resetForm();
      Alert.alert('Başarılı', 'Entegrasyon eklendi');
    },
    onError: (error: any) => {
      Alert.alert('Hata', error.message || 'Entegrasyon eklenemedi');
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => 
      api.put(`/integrations/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['integrations'] });
      setShowForm(false);
      setEditMode(false);
      setSelectedIntegration(null);
      resetForm();
      Alert.alert('Başarılı', 'Entegrasyon güncellendi');
    },
    onError: (error: any) => {
      Alert.alert('Hata', error.message || 'Entegrasyon güncellenemedi');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/integrations/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['integrations'] });
      Alert.alert('Başarılı', 'Entegrasyon silindi');
    },
    onError: (error: any) => {
      Alert.alert('Hata', error.message || 'Entegrasyon silinemedi');
    },
  });

  const resetForm = () => {
    setFormData({
      name: '',
      type: '',
      apiKey: '',
      endpoint: '',
      status: 'active',
    });
  };

  const handleSubmit = () => {
    if (!formData.name || !formData.type) {
      Alert.alert('Hata', 'Lütfen gerekli alanları doldurun');
      return;
    }

    if (editMode && selectedIntegration) {
      updateMutation.mutate({ id: selectedIntegration.ID, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleEdit = (integration: any) => {
    setSelectedIntegration(integration);
    setEditMode(true);
    setFormData({
      name: integration.Name,
      type: integration.Type,
      apiKey: integration.ApiKey,
      endpoint: integration.Endpoint,
      status: integration.Status,
    });
    setShowForm(true);
  };

  const handleDelete = (integration: any) => {
    Alert.alert(
      'Entegrasyon Sil',
      'Bu entegrasyonu silmek istediğinize emin misiniz?',
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: 'Sil',
          style: 'destructive',
          onPress: () => deleteMutation.mutate(integration.ID),
        },
      ]
    );
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditMode(false);
    setSelectedIntegration(null);
    resetForm();
  };

  const handleTestConnection = (integration: any) => {
    Alert.alert(
      'Bağlantı Testi',
      `${integration.Name} entegrasyonu için bağlantı testi yapılacak.`,
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: 'Test Et',
          onPress: () => {
            api.post(`/integrations/${integration.ID}/test`)
              .then(() => Alert.alert('Başarılı', 'Bağlantı başarılı'))
              .catch(() => Alert.alert('Hata', 'Bağlantı başarısız'));
          },
        },
      ]
    );
  };

  const getTypeIcon = (type: string) => {
    if (!type) return 'extension';
    switch (type.toLowerCase()) {
      case 'payment':
        return 'payment';
      case 'notification':
        return 'notifications';
      case 'calendar':
        return 'calendar-today';
      case 'storage':
        return 'cloud';
      case 'api':
        return 'api';
      default:
        return 'extension';
    }
  };

  const getStatusColor = (status: string) => {
    if (!status) return colors.textSecondary;
    switch (status.toLowerCase()) {
      case 'active':
        return colors.success;
      case 'inactive':
        return colors.error;
      case 'error':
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
            <Text style={styles.headerTitle}>Entegrasyonlar</Text>
            <Text style={styles.headerSubtitle}>Dış sistem entegrasyonları</Text>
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
              {editMode ? 'Entegrasyon Güncelle' : 'Yeni Entegrasyon'}
            </Text>
            <Input
              label="Entegrasyon Adı"
              value={formData.name}
              onChangeText={(text: string) => setFormData({ ...formData, name: text })}
              icon="label"
              style={{ marginBottom: spacing.md }}
            />
            <Input
              label="Entegrasyon Tipi"
              value={formData.type}
              onChangeText={(text: string) => setFormData({ ...formData, type: text })}
              icon="category"
              style={{ marginBottom: spacing.md }}
            />
            <Input
              label="API Anahtarı"
              value={formData.apiKey}
              onChangeText={(text: string) => setFormData({ ...formData, apiKey: text })}
              icon="vpn-key"
              style={{ marginBottom: spacing.md }}
              secureTextEntry
            />
            <Input
              label="Endpoint"
              value={formData.endpoint}
              onChangeText={(text: string) => setFormData({ ...formData, endpoint: text })}
              icon="link"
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
          Entegrasyonlar ({integrations?.length || 0})
        </Text>

        {isLoading ? (
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>Yükleniyor...</Text>
          </View>
        ) : integrations?.length > 0 ? (
          integrations.map((integration: any, index: number) => (
            <Card key={integration.ID || index} shadow="sm">
              <View style={styles.integrationHeader}>
                <View style={styles.integrationInfo}>
                  <View style={[styles.integrationIcon, { backgroundColor: `${colors.warning}20`, borderRadius: borderRadius.round }]}>
                    <MaterialIcons
                      name={getTypeIcon(integration.Type)}
                      size={20}
                      color={colors.warning}
                    />
                  </View>
                  <View style={styles.integrationDetails}>
                    <Text style={[styles.integrationName, { color: colors.text }]}>{integration.Name || integration.name || integration.integration_name || 'İsimsiz Entegrasyon'}</Text>
                    <Text style={[styles.integrationType, { color: colors.textSecondary }]}>{integration.Type || integration.type || integration.integration_type || '-'}</Text>
                    {(integration.Endpoint || integration.endpoint) && (
                      <Text style={[styles.integrationEndpoint, { color: colors.textSecondary }]} numberOfLines={1}>
                        {integration.Endpoint || integration.endpoint || '-'}
                      </Text>
                    )}
                  </View>
                </View>
                <View style={styles.integrationActions}>
                  <View
                    style={[styles.statusBadge, { backgroundColor: `${getStatusColor(integration.Status || integration.status || integration.integration_status)}20`, borderRadius: borderRadius.round }]}
                  >
                    <Text
                      style={[styles.statusBadgeText, { color: getStatusColor(integration.Status || integration.status || integration.integration_status) }]}
                    >
                      {integration.Status || integration.status || integration.integration_status || '-'}
                    </Text>
                  </View>
                  <TouchableOpacity onPress={() => handleTestConnection(integration)} activeOpacity={0.6}>
                    <MaterialIcons name="wifi-tethering" size={20} color={colors.success} />
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => handleEdit(integration)} activeOpacity={0.6}>
                    <MaterialIcons name="edit" size={20} color={colors.info} />
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => handleDelete(integration)} activeOpacity={0.6}>
                    <MaterialIcons name="delete" size={20} color={colors.error} />
                  </TouchableOpacity>
                </View>
              </View>
            </Card>
          ))
        ) : (
          <View style={styles.emptyContainer}>
            <MaterialIcons name="extension" size={64} color={colors.border} />
            <Text style={[styles.emptyTitle, { color: colors.textSecondary }]}>Entegrasyon bulunamadı</Text>
            <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>Yeni entegrasyon eklemek için + butonuna tıklayın</Text>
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
  integrationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  integrationInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  integrationIcon: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  integrationDetails: {
    marginLeft: 12,
    flex: 1,
  },
  integrationName: {
    fontWeight: '600',
  },
  integrationType: {
    fontSize: 14,
  },
  integrationEndpoint: {
    fontSize: 12,
    marginTop: 4,
  },
  integrationActions: {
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
