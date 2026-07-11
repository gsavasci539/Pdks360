import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { MaterialIcons } from '@expo/vector-icons';
import { Card, Button, Input } from '@/components/ui';
import { departmentsAPI } from '@/services/api';

export default function DepartmentsScreen() {
  const queryClient = useQueryClient();
  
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
    <ScrollView className="flex-1 bg-gray-50">
      <View className="bg-primary-500 p-6 pb-8">
        <View className="flex-row justify-between items-start">
          <View>
            <Text className="text-white text-xl font-bold">Departmanlar</Text>
            <Text className="text-white/80 mt-1">Departman yönetimi</Text>
          </View>
          <TouchableOpacity
            onPress={() => setShowForm(true)}
            className="bg-white/20 p-2 rounded-lg"
          >
            <MaterialIcons name="add" size={24} color="white" />
          </TouchableOpacity>
        </View>
      </View>

      {showForm && (
        <View className="px-4 -mt-4">
          <Card className="p-4">
            <Text className="font-bold text-gray-900 mb-3">
              {editMode ? 'Departman Güncelle' : 'Yeni Departman'}
            </Text>
            <Input
              label="Departman Adı"
              value={departmentName}
              onChangeText={setDepartmentName}
              icon="business"
              className="mb-3"
            />
            <View className="flex-row gap-3">
              <Button
                title="İptal"
                onPress={handleCancel}
                variant="outlined"
                className="flex-1"
              />
              <Button
                title={editMode ? 'Güncelle' : 'Ekle'}
                onPress={handleSubmit}
                loading={createMutation.isPending || updateMutation.isPending}
                className="flex-1"
              />
            </View>
          </Card>
        </View>
      )}

      <View className="px-4 mt-6 mb-6">
        <Text className="text-lg font-bold text-gray-900 mb-3">
          Departman Listesi ({departments?.length || 0})
        </Text>

        {isLoading ? (
          <View className="py-8 items-center">
            <Text className="text-gray-600">Yükleniyor...</Text>
          </View>
        ) : departments?.length > 0 ? (
          departments.map((department: any, index: number) => (
            <Card key={department.ID || index} className="p-4 mb-3">
              <View className="flex-row items-center justify-between">
                <View className="flex-row items-center flex-1">
                  <View className="w-10 h-10 bg-purple-100 rounded-full items-center justify-center">
                    <MaterialIcons name="account-tree" size={20} color="#9c27b0" />
                  </View>
                  <View className="ml-3">
                    <Text className="font-semibold text-gray-900">{department.DepartmentName}</Text>
                  </View>
                </View>
                <View className="flex-row gap-2">
                  <TouchableOpacity onPress={() => handleEdit(department)}>
                    <MaterialIcons name="edit" size={20} color="#2196f3" />
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => handleDelete(department)}>
                    <MaterialIcons name="delete" size={20} color="#f44336" />
                  </TouchableOpacity>
                </View>
              </View>
            </Card>
          ))
        ) : (
          <View className="py-12 items-center">
            <MaterialIcons name="account-tree" size={64} color="#d1d5db" />
            <Text className="text-gray-500 mt-4 text-lg">Departman bulunamadı</Text>
            <Text className="text-gray-400 mt-2">Yeni departman eklemek için + butonuna tıklayın</Text>
          </View>
        )}
      </View>
    </ScrollView>
  );
}
