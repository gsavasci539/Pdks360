import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { MaterialIcons } from '@expo/vector-icons';
import { Card, Button, Input } from '@/components/ui';
import { employeesAPI } from '@/services/api';
import { useTheme } from '@/components/ui/ThemeProvider';

export default function UsersScreen() {
  const queryClient = useQueryClient();
  const { colors, spacing, borderRadius } = useTheme();
  
  const [showForm, setShowForm] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    department: '',
    position: '',
  });

  const { data: users, isLoading } = useQuery({
    queryKey: ['admin-users'],
    queryFn: employeesAPI.getAll,
  });

  const createMutation = useMutation({
    mutationFn: employeesAPI.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      setShowForm(false);
      resetForm();
      Alert.alert('Başarılı', 'Kullanıcı eklendi');
    },
    onError: (error: any) => {
      Alert.alert('Hata', error.message || 'Kullanıcı eklenemedi');
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => employeesAPI.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      setShowForm(false);
      setEditMode(false);
      setSelectedUser(null);
      resetForm();
      Alert.alert('Başarılı', 'Kullanıcı güncellendi');
    },
    onError: (error: any) => {
      Alert.alert('Hata', error.message || 'Kullanıcı güncellenemedi');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: employeesAPI.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      Alert.alert('Başarılı', 'Kullanıcı silindi');
    },
    onError: (error: any) => {
      Alert.alert('Hata', error.message || 'Kullanıcı silinemedi');
    },
  });

  const handleSubmit = () => {
    if (!formData.firstName || !formData.lastName || !formData.email) {
      Alert.alert('Hata', 'Lütfen zorunlu alanları doldurun');
      return;
    }

    if (editMode && selectedUser) {
      updateMutation.mutate({ id: selectedUser.ID, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleEdit = (user: any) => {
    setSelectedUser(user);
    setEditMode(true);
    setFormData({
      firstName: user.FirstName,
      lastName: user.LastName,
      email: user.Email,
      phone: user.Phone,
      department: user.Department,
      position: user.Position,
    });
    setShowForm(true);
  };

  const handleDelete = (user: any) => {
    Alert.alert(
      'Kullanıcı Sil',
      'Bu kullanıcıyı silmek istediğinize emin misiniz?',
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: 'Sil',
          style: 'destructive',
          onPress: () => deleteMutation.mutate(user.ID),
        },
      ]
    );
  };

  const resetForm = () => {
    setFormData({
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      department: '',
      position: '',
    });
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditMode(false);
    setSelectedUser(null);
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
            <Text style={styles.headerTitle}>Kullanıcı Yönetimi</Text>
            <Text style={styles.headerSubtitle}>Sistem kullanıcılarını yönetin</Text>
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
              {editMode ? 'Kullanıcı Güncelle' : 'Yeni Kullanıcı'}
            </Text>
            <Input
              label="Ad"
              value={formData.firstName}
              onChangeText={(text) => setFormData({ ...formData, firstName: text })}
              icon="person"
              style={{ marginBottom: spacing.md }}
            />
            <Input
              label="Soyad"
              value={formData.lastName}
              onChangeText={(text) => setFormData({ ...formData, lastName: text })}
              icon="person"
              style={{ marginBottom: spacing.md }}
            />
            <Input
              label="E-posta"
              value={formData.email}
              onChangeText={(text) => setFormData({ ...formData, email: text })}
              icon="email"
              keyboardType="email-address"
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
              label="Departman"
              value={formData.department}
              onChangeText={(text) => setFormData({ ...formData, department: text })}
              icon="business"
              style={{ marginBottom: spacing.md }}
            />
            <Input
              label="Pozisyon"
              value={formData.position}
              onChangeText={(text) => setFormData({ ...formData, position: text })}
              icon="work"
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
          Kullanıcı Listesi ({users?.length || 0})
        </Text>

        {isLoading ? (
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>Yükleniyor...</Text>
          </View>
        ) : users?.length > 0 ? (
          users.map((user: any, index: number) => (
            <Card key={user.ID || index} shadow="sm">
              <View style={styles.userHeader}>
                <View style={styles.userInfo}>
                  <View style={[styles.userIcon, { backgroundColor: `${colors.primary}20`, borderRadius: borderRadius.round }]}>
                    <MaterialIcons name="person" size={20} color={colors.primary} />
                  </View>
                  <View style={styles.userDetails}>
                    <Text style={[styles.userName, { color: colors.text }]}>
                      {user.FirstName || user.first_name || user.first || ''} {user.LastName || user.last_name || user.last || ''}
                    </Text>
                    <Text style={[styles.userEmail, { color: colors.textSecondary }]}>{user.Email || user.email || user.email_address || '-'}</Text>
                    {(user.Department || user.department) && (
                      <Text style={[styles.userDepartment, { color: colors.textSecondary }]}>
                        {user.Department || user.department || '-'}
                      </Text>
                    )}
                  </View>
                </View>
                <View style={styles.userActions}>
                  <TouchableOpacity onPress={() => handleEdit(user)} activeOpacity={0.6}>
                    <MaterialIcons name="edit" size={20} color={colors.info} />
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => handleDelete(user)} activeOpacity={0.6}>
                    <MaterialIcons name="delete" size={20} color={colors.error} />
                  </TouchableOpacity>
                </View>
              </View>
            </Card>
          ))
        ) : (
          <View style={styles.emptyContainer}>
            <MaterialIcons name="people" size={64} color={colors.border} />
            <Text style={[styles.emptyTitle, { color: colors.textSecondary }]}>Kullanıcı bulunamadı</Text>
            <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>Yeni kullanıcı eklemek için + butonuna tıklayın</Text>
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
  userHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  userIcon: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  userDetails: {
    marginLeft: 12,
  },
  userName: {
    fontWeight: '600',
  },
  userEmail: {
    fontSize: 14,
    marginTop: 2,
  },
  userDepartment: {
    fontSize: 12,
    marginTop: 2,
  },
  userActions: {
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
