import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { MaterialIcons } from '@expo/vector-icons';
import { Card, Button, Input } from '@/components/ui';
import { branchesAPI } from '@/services/api';
import { useTheme } from '@/components/ui/ThemeProvider';

export default function BranchesScreen() {
  const queryClient = useQueryClient();
  const { colors, spacing, borderRadius } = useTheme();
  
  const [showForm, setShowForm] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [selectedBranch, setSelectedBranch] = useState<any>(null);
  const [formData, setFormData] = useState({
    name: '',
    address: '',
    city: '',
    phone: '',
    manager: '',
  });

  const { data: branches, isLoading } = useQuery({
    queryKey: ['admin-branches'],
    queryFn: branchesAPI.getAll,
  });

  const createMutation = useMutation({
    mutationFn: branchesAPI.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-branches'] });
      setShowForm(false);
      resetForm();
      Alert.alert('Başarılı', 'Şube eklendi');
    },
    onError: (error: any) => {
      Alert.alert('Hata', error.message || 'Şube eklenemedi');
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => branchesAPI.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-branches'] });
      setShowForm(false);
      setEditMode(false);
      setSelectedBranch(null);
      resetForm();
      Alert.alert('Başarılı', 'Şube güncellendi');
    },
    onError: (error: any) => {
      Alert.alert('Hata', error.message || 'Şube güncellenemedi');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: branchesAPI.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-branches'] });
      Alert.alert('Başarılı', 'Şube silindi');
    },
    onError: (error: any) => {
      Alert.alert('Hata', error.message || 'Şube silinemedi');
    },
  });

  const handleSubmit = () => {
    if (!formData.name || !formData.city) {
      Alert.alert('Hata', 'Lütfen şube adı ve şehir girin');
      return;
    }

    if (editMode && selectedBranch) {
      updateMutation.mutate({ id: selectedBranch.ID, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleEdit = (branch: any) => {
    setSelectedBranch(branch);
    setEditMode(true);
    setFormData({
      name: branch.Name,
      address: branch.Address || '',
      city: branch.City,
      phone: branch.Phone || '',
      manager: branch.Manager || '',
    });
    setShowForm(true);
  };

  const handleDelete = (branch: any) => {
    Alert.alert(
      'Şube Sil',
      'Bu şubeyi silmek istediğinize emin misiniz?',
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: 'Sil',
          style: 'destructive',
          onPress: () => deleteMutation.mutate(branch.ID),
        },
      ]
    );
  };

  const resetForm = () => {
    setFormData({
      name: '',
      address: '',
      city: '',
      phone: '',
      manager: '',
    });
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditMode(false);
    setSelectedBranch(null);
    resetForm();
  };

  return (
    <ScrollView 
      style={[styles.container, { backgroundColor: colors.canvas }]}
      contentContainerStyle={{ paddingBottom: spacing.xxl }}
    >
      <View style={[styles.header, { backgroundColor: colors.primary }]}>
        <View style={styles.headerContent}>
          <View>
            <Text style={styles.headerTitle}>Şube Yönetimi</Text>
            <Text style={styles.headerSubtitle}>Şubeleri yönetin</Text>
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
              {editMode ? 'Şube Güncelle' : 'Yeni Şube'}
            </Text>
            <Input
              label="Şube Adı"
              value={formData.name}
              onChangeText={(text) => setFormData({ ...formData, name: text })}
              icon="business"
              style={{ marginBottom: spacing.md }}
            />
            <Input
              label="Adres"
              value={formData.address}
              onChangeText={(text) => setFormData({ ...formData, address: text })}
              icon="location-on"
              style={{ marginBottom: spacing.md }}
            />
            <Input
              label="Şehir"
              value={formData.city}
              onChangeText={(text) => setFormData({ ...formData, city: text })}
              icon="location-city"
              style={{ marginBottom: spacing.md }}
            />
            <Input
              label="Telefon"
              value={formData.phone}
              onChangeText={(text) => setFormData({ ...formData, phone: text })}
              icon="phone"
              keyboardType="phone-pad"
              style={{ marginBottom: spacing.md }}
            />
            <Input
              label="Şube Yöneticisi"
              value={formData.manager}
              onChangeText={(text) => setFormData({ ...formData, manager: text })}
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
          Şube Listesi ({branches?.length || 0})
        </Text>

        {isLoading ? (
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>Yükleniyor...</Text>
          </View>
        ) : branches?.length > 0 ? (
          branches.map((branch: any, index: number) => (
            <Card key={branch.ID || index} shadow="sm">
              <View style={styles.branchHeader}>
                <View style={styles.branchInfo}>
                  <View style={[styles.branchIcon, { backgroundColor: `${colors.primary}20`, borderRadius: borderRadius.round }]}>
                    <MaterialIcons name="location-city" size={20} color={colors.primary} />
                  </View>
                  <View style={styles.branchDetails}>
                    <Text style={[styles.branchName, { color: colors.text }]}>{branch.Name || branch.name || branch.branch_name || 'İsimsiz Şube'}</Text>
                    <Text style={[styles.branchCity, { color: colors.textSecondary }]}>
                      <MaterialIcons name="location-on" size={14} color={colors.textSecondary} />
                      {' '}{branch.City || branch.city || '-'}
                    </Text>
                    {(branch.Address || branch.address) && (
                      <Text style={[styles.branchAddress, { color: colors.textSecondary }]}>{branch.Address || branch.address || '-'}</Text>
                    )}
                    {(branch.Manager || branch.manager) && (
                      <Text style={[styles.branchManager, { color: colors.textSecondary }]}>
                        Yönetici: {branch.Manager || branch.manager || '-'}
                      </Text>
                    )}
                  </View>
                </View>
                <View style={styles.branchActions}>
                  <TouchableOpacity onPress={() => handleEdit(branch)} activeOpacity={0.6}>
                    <MaterialIcons name="edit" size={20} color={colors.info} />
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => handleDelete(branch)} activeOpacity={0.6}>
                    <MaterialIcons name="delete" size={20} color={colors.error} />
                  </TouchableOpacity>
                </View>
              </View>
            </Card>
          ))
        ) : (
          <View style={styles.emptyContainer}>
            <MaterialIcons name="location-city" size={64} color={colors.border} />
            <Text style={[styles.emptyTitle, { color: colors.textSecondary }]}>Şube bulunamadı</Text>
            <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>Yeni şube eklemek için + butonuna tıklayın</Text>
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
  branchHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  branchInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  branchIcon: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  branchDetails: {
    marginLeft: 12,
  },
  branchName: {
    fontWeight: '600',
  },
  branchCity: {
    fontSize: 14,
    marginTop: 2,
  },
  branchAddress: {
    fontSize: 14,
    marginTop: 2,
  },
  branchManager: {
    fontSize: 12,
    marginTop: 2,
  },
  branchActions: {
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
