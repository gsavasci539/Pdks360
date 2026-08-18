import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { MaterialIcons } from '@expo/vector-icons';
import { Card, Button, Input } from '@/components/ui';
import { rolesAPI } from '@/services/api';
import { useTheme } from '@/components/ui/ThemeProvider';

export default function RolesScreen() {
  const queryClient = useQueryClient();
  const { colors, spacing, borderRadius } = useTheme();
  
  const [showForm, setShowForm] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [selectedRole, setSelectedRole] = useState<any>(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    permissions: [],
  });

  const { data: roles, isLoading } = useQuery({
    queryKey: ['admin-roles'],
    queryFn: rolesAPI.getAll,
  });

  const createMutation = useMutation({
    mutationFn: rolesAPI.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-roles'] });
      setShowForm(false);
      resetForm();
      Alert.alert('Başarılı', 'Rol eklendi');
    },
    onError: (error: any) => {
      Alert.alert('Hata', error.message || 'Rol eklenemedi');
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => rolesAPI.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-roles'] });
      setShowForm(false);
      setEditMode(false);
      setSelectedRole(null);
      resetForm();
      Alert.alert('Başarılı', 'Rol güncellendi');
    },
    onError: (error: any) => {
      Alert.alert('Hata', error.message || 'Rol güncellenemedi');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: rolesAPI.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-roles'] });
      Alert.alert('Başarılı', 'Rol silindi');
    },
    onError: (error: any) => {
      Alert.alert('Hata', error.message || 'Rol silinemedi');
    },
  });

  const handleSubmit = () => {
    if (!formData.name) {
      Alert.alert('Hata', 'Lütfen rol adı girin');
      return;
    }

    if (editMode && selectedRole) {
      updateMutation.mutate({ id: selectedRole.ID, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleEdit = (role: any) => {
    setSelectedRole(role);
    setEditMode(true);
    setFormData({
      name: role.Name,
      description: role.Description || '',
      permissions: role.Permissions || [],
    });
    setShowForm(true);
  };

  const handleDelete = (role: any) => {
    Alert.alert(
      'Rol Sil',
      'Bu rolü silmek istediğinize emin misiniz?',
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: 'Sil',
          style: 'destructive',
          onPress: () => deleteMutation.mutate(role.ID),
        },
      ]
    );
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      permissions: [],
    });
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditMode(false);
    setSelectedRole(null);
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
            <Text style={styles.headerTitle}>Rol Yönetimi</Text>
            <Text style={styles.headerSubtitle}>Kullanıcı rollerini ve yetkileri yönetin</Text>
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
              {editMode ? 'Rol Güncelle' : 'Yeni Rol'}
            </Text>
            <Input
              label="Rol Adı"
              value={formData.name}
              onChangeText={(text) => setFormData({ ...formData, name: text })}
              icon="admin-panel-settings"
              style={{ marginBottom: spacing.md }}
            />
            <Input
              label="Açıklama"
              value={formData.description}
              onChangeText={(text) => setFormData({ ...formData, description: text })}
              icon="description"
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
          Rol Listesi ({roles?.length || 0})
        </Text>

        {isLoading ? (
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>Yükleniyor...</Text>
          </View>
        ) : roles?.length > 0 ? (
          roles.map((role: any, index: number) => (
            <Card key={role.ID || index} shadow="sm">
              <View style={styles.roleHeader}>
                <View style={styles.roleInfo}>
                  <View style={[styles.roleIcon, { backgroundColor: `${colors.primary}20`, borderRadius: borderRadius.round }]}>
                    <MaterialIcons name="admin-panel-settings" size={20} color={colors.primary} />
                  </View>
                  <View style={styles.roleDetails}>
                    <Text style={[styles.roleName, { color: colors.text }]}>{role.Name || role.name || role.role_name || 'İsimsiz Rol'}</Text>
                    {(role.Description || role.description) && (
                      <Text style={[styles.roleDescription, { color: colors.textSecondary }]}>
                        {role.Description || role.description || '-'}
                      </Text>
                    )}
                    <View style={styles.permissions}>
                      {(role.Permissions || role.permissions || role.permissions_list)?.slice(0, 3).map((perm: string, i: number) => (
                        <View key={i} style={[styles.permissionBadge, { backgroundColor: `${colors.info}20`, borderRadius: borderRadius.round, paddingHorizontal: spacing.sm, paddingVertical: spacing.xs }]}>
                          <Text style={[styles.permissionText, { color: colors.info, fontSize: 10 }]}>{perm}</Text>
                        </View>
                      ))}
                      {(role.Permissions || role.permissions || role.permissions_list)?.length > 3 && (
                        <Text style={[styles.moreText, { color: colors.textSecondary }]}>+{(role.Permissions || role.permissions || role.permissions_list).length - 3}</Text>
                      )}
                    </View>
                  </View>
                </View>
                <View style={styles.roleActions}>
                  <TouchableOpacity onPress={() => handleEdit(role)} activeOpacity={0.6}>
                    <MaterialIcons name="edit" size={20} color={colors.info} />
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => handleDelete(role)} activeOpacity={0.6}>
                    <MaterialIcons name="delete" size={20} color={colors.error} />
                  </TouchableOpacity>
                </View>
              </View>
            </Card>
          ))
        ) : (
          <View style={styles.emptyContainer}>
            <MaterialIcons name="admin-panel-settings" size={64} color={colors.border} />
            <Text style={[styles.emptyTitle, { color: colors.textSecondary }]}>Rol bulunamadı</Text>
            <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>Yeni rol eklemek için + butonuna tıklayın</Text>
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
  roleHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  roleInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  roleIcon: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  roleDetails: {
    marginLeft: 12,
  },
  roleName: {
    fontWeight: '600',
  },
  roleDescription: {
    fontSize: 14,
    marginTop: 2,
  },
  permissions: {
    flexDirection: 'row',
    gap: 4,
    marginTop: 4,
    flexWrap: 'wrap',
  },
  permissionBadge: {},
  permissionText: {},
  moreText: {
    fontSize: 10,
  },
  roleActions: {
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
