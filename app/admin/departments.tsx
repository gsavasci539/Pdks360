import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { MaterialIcons } from '@expo/vector-icons';
import { Card, Button, Input } from '@/components/ui';
import { departmentsAPI } from '@/services/api';
import { useTheme } from '@/components/ui/ThemeProvider';

export default function DepartmentsScreen() {
  const queryClient = useQueryClient();
  const { colors, spacing, borderRadius } = useTheme();
  
  const [showForm, setShowForm] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [selectedDepartment, setSelectedDepartment] = useState<any>(null);
  const [departmentName, setDepartmentName] = useState('');

  const { data: departments, isLoading } = useQuery({
    queryKey: ['departments'],
    queryFn: departmentsAPI.getAll,
  });

  const createMutation = useMutation({
    mutationFn: departmentsAPI.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['departments'] });
      setShowForm(false);
      setDepartmentName('');
      Alert.alert('Başarılı', 'Departman eklendi');
    },
    onError: (error: any) => {
      Alert.alert('Hata', error.message || 'Departman eklenemedi');
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => departmentsAPI.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['departments'] });
      setShowForm(false);
      setEditMode(false);
      setSelectedDepartment(null);
      setDepartmentName('');
      Alert.alert('Başarılı', 'Departman güncellendi');
    },
    onError: (error: any) => {
      Alert.alert('Hata', error.message || 'Departman güncellenemedi');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: departmentsAPI.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['departments'] });
      Alert.alert('Başarılı', 'Departman silindi');
    },
    onError: (error: any) => {
      Alert.alert('Hata', error.message || 'Departman silinemedi');
    },
  });

  const handleSubmit = () => {
    if (!departmentName) {
      Alert.alert('Hata', 'Lütfen departman adı girin');
      return;
    }

    if (editMode && selectedDepartment) {
      updateMutation.mutate({ id: selectedDepartment.ID, data: { DepartmentName: departmentName } });
    } else {
      createMutation.mutate({ DepartmentName: departmentName });
    }
  };

  const handleEdit = (department: any) => {
    setSelectedDepartment(department);
    setEditMode(true);
    setDepartmentName(department.DepartmentName);
    setShowForm(true);
  };

  const handleDelete = (department: any) => {
    Alert.alert(
      'Departman Sil',
      'Bu departmanı silmek istediğinize emin misiniz?',
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: 'Sil',
          style: 'destructive',
          onPress: () => deleteMutation.mutate(department.ID),
        },
      ]
    );
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditMode(false);
    setSelectedDepartment(null);
    setDepartmentName('');
  };

  return (
    <ScrollView 
      style={[styles.container, { backgroundColor: colors.canvas }]}
      contentContainerStyle={{ paddingBottom: spacing.xxl }}
    >
      <View style={[styles.header, { backgroundColor: colors.primary }]}>
        <View style={styles.headerContent}>
          <View>
            <Text style={styles.headerTitle}>Departmanlar</Text>
            <Text style={styles.headerSubtitle}>Departman yönetimi</Text>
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
              {editMode ? 'Departman Güncelle' : 'Yeni Departman'}
            </Text>
            <Input
              label="Departman Adı"
              value={departmentName}
              onChangeText={setDepartmentName}
              icon="business"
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
          Departman Listesi ({departments?.length || 0})
        </Text>

        {isLoading ? (
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>Yükleniyor...</Text>
          </View>
        ) : departments?.length > 0 ? (
          departments.map((department: any, index: number) => (
            <Card key={department.ID || index} shadow="sm">
              <View style={styles.departmentHeader}>
                <View style={styles.departmentInfo}>
                  <View style={[styles.departmentIcon, { backgroundColor: `${colors.primary}20`, borderRadius: borderRadius.round }]}>
                    <MaterialIcons name="account-tree" size={20} color={colors.primary} />
                  </View>
                  <View style={styles.departmentDetails}>
                    <Text style={[styles.departmentName, { color: colors.text }]}>{department.DepartmentName || department.department_name || department.name || 'İsimsiz Departman'}</Text>
                  </View>
                </View>
                <View style={styles.departmentActions}>
                  <TouchableOpacity onPress={() => handleEdit(department)} activeOpacity={0.6}>
                    <MaterialIcons name="edit" size={20} color={colors.info} />
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => handleDelete(department)} activeOpacity={0.6}>
                    <MaterialIcons name="delete" size={20} color={colors.error} />
                  </TouchableOpacity>
                </View>
              </View>
            </Card>
          ))
        ) : (
          <View style={styles.emptyContainer}>
            <MaterialIcons name="account-tree" size={64} color={colors.border} />
            <Text style={[styles.emptyTitle, { color: colors.textSecondary }]}>Departman bulunamadı</Text>
            <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>Yeni departman eklemek için + butonuna tıklayın</Text>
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
  departmentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  departmentInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  departmentIcon: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  departmentDetails: {
    marginLeft: 12,
  },
  departmentName: {
    fontWeight: '600',
  },
  departmentActions: {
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
