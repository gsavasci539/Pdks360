import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { MaterialIcons } from '@expo/vector-icons';
import { Card, Button, Input } from '@/components/ui';
import { api } from '@/services/api';

export default function MealMenuScreen() {
  const queryClient = useQueryClient();
  
  const [showForm, setShowForm] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [selectedMenu, setSelectedMenu] = useState<any>(null);
  const [formData, setFormData] = useState({
    date: '',
    mealType: '',
    mainCourse: '',
    sideDish: '',
    soup: '',
    dessert: '',
    calories: '',
  });

  const { data: menus, isLoading } = useQuery({
    queryKey: ['meal-menus'],
    queryFn: () => api.get('/api/meal-menus'),
  });

  const createMutation = useMutation({
    mutationFn: (data: any) => api.post('/api/meal-menus', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['meal-menus'] });
      setShowForm(false);
      resetForm();
      Alert.alert('Başarılı', 'Menü eklendi');
    },
    onError: (error: any) => {
      Alert.alert('Hata', error.message || 'Menü eklenemedi');
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => 
      api.put(`/api/meal-menus/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['meal-menus'] });
      setShowForm(false);
      setEditMode(false);
      setSelectedMenu(null);
      resetForm();
      Alert.alert('Başarılı', 'Menü güncellendi');
    },
    onError: (error: any) => {
      Alert.alert('Hata', error.message || 'Menü güncellenemedi');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/api/meal-menus/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['meal-menus'] });
      Alert.alert('Başarılı', 'Menü silindi');
    },
    onError: (error: any) => {
      Alert.alert('Hata', error.message || 'Menü silinemedi');
    },
  });

  const resetForm = () => {
    setFormData({
      date: '',
      mealType: '',
      mainCourse: '',
      sideDish: '',
      soup: '',
      dessert: '',
      calories: '',
    });
  };

  const handleSubmit = () => {
    if (!formData.date || !formData.mealType || !formData.mainCourse) {
      Alert.alert('Hata', 'Lütfen gerekli alanları doldurun');
      return;
    }

    if (editMode && selectedMenu) {
      updateMutation.mutate({ id: selectedMenu.ID, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleEdit = (menu: any) => {
    setSelectedMenu(menu);
    setEditMode(true);
    setFormData({
      date: menu.Date,
      mealType: menu.MealType,
      mainCourse: menu.MainCourse,
      sideDish: menu.SideDish,
      soup: menu.Soup,
      dessert: menu.Dessert,
      calories: menu.Calories,
    });
    setShowForm(true);
  };

  const handleDelete = (menu: any) => {
    Alert.alert(
      'Menü Sil',
      'Bu menüyü silmek istediğinize emin misiniz?',
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: 'Sil',
          style: 'destructive',
          onPress: () => deleteMutation.mutate(menu.ID),
        },
      ]
    );
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditMode(false);
    setSelectedMenu(null);
    resetForm();
  };

  const getMealIcon = (mealType: string) => {
    switch (mealType.toLowerCase()) {
      case 'kahvaltı':
        return 'free-breakfast';
      case 'öğle':
        return 'restaurant';
      case 'akşam':
        return 'dinner-dining';
      default:
        return 'restaurant-menu';
    }
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('tr-TR', { weekday: 'long', day: 'numeric', month: 'long' });
  };

  return (
    <ScrollView className="flex-1 bg-gray-50">
      <View className="bg-primary-500 p-6 pb-8">
        <View className="flex-row justify-between items-start">
          <View>
            <Text className="text-white text-xl font-bold">Yemek Menüsü</Text>
            <Text className="text-white/80 mt-1">Günlük yemek menüleri</Text>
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
              {editMode ? 'Menü Güncelle' : 'Yeni Menü'}
            </Text>
            <Input
              label="Tarih"
              value={formData.date}
              onChangeText={(text: string) => setFormData({ ...formData, date: text })}
              icon="calendar-today"
              className="mb-3"
            />
            <Input
              label="Öğün Tipi"
              value={formData.mealType}
              onChangeText={(text: string) => setFormData({ ...formData, mealType: text })}
              icon="restaurant"
              className="mb-3"
            />
            <Input
              label="Ana Yemek"
              value={formData.mainCourse}
              onChangeText={(text: string) => setFormData({ ...formData, mainCourse: text })}
              icon="lunch-dining"
              className="mb-3"
            />
            <Input
              label="Yan Yemek"
              value={formData.sideDish}
              onChangeText={(text: string) => setFormData({ ...formData, sideDish: text })}
              icon="set-meal"
              className="mb-3"
            />
            <Input
              label="Çorba"
              value={formData.soup}
              onChangeText={(text: string) => setFormData({ ...formData, soup: text })}
              icon="soup-kitchen"
              className="mb-3"
            />
            <Input
              label="Tatlı"
              value={formData.dessert}
              onChangeText={(text: string) => setFormData({ ...formData, dessert: text })}
              icon="cake"
              className="mb-3"
            />
            <Input
              label="Kalori"
              value={formData.calories}
              onChangeText={(text: string) => setFormData({ ...formData, calories: text })}
              icon="local-fire-department"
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
          Menüler ({menus?.length || 0})
        </Text>

        {isLoading ? (
          <View className="py-8 items-center">
            <Text className="text-gray-600">Yükleniyor...</Text>
          </View>
        ) : menus?.length > 0 ? (
          menus.map((menu: any, index: number) => (
            <Card key={menu.ID || index} className="p-4 mb-3">
              <View className="flex-row items-center justify-between mb-3">
                <View className="flex-row items-center flex-1">
                  <View className="w-10 h-10 bg-orange-100 rounded-full items-center justify-center">
                    <MaterialIcons
                      name={getMealIcon(menu.MealType)}
                      size={20}
                      color="#ff9800"
                    />
                  </View>
                  <View className="ml-3 flex-1">
                    <Text className="font-semibold text-gray-900">{menu.MealType}</Text>
                    <Text className="text-sm text-gray-600">{formatDate(menu.Date)}</Text>
                  </View>
                </View>
                <View className="flex-row gap-2">
                  <TouchableOpacity onPress={() => handleEdit(menu)}>
                    <MaterialIcons name="edit" size={20} color="#2196f3" />
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => handleDelete(menu)}>
                    <MaterialIcons name="delete" size={20} color="#f44336" />
                  </TouchableOpacity>
                </View>
              </View>

              <View className="bg-gray-50 rounded-lg p-3">
                <View className="flex-row items-center mb-1">
                  <MaterialIcons name="lunch-dining" size={14} color="#9e9e9e" />
                  <Text className="text-sm text-gray-700 ml-2">{menu.MainCourse}</Text>
                </View>
                {menu.SideDish && (
                  <View className="flex-row items-center mb-1">
                    <MaterialIcons name="set-meal" size={14} color="#9e9e9e" />
                    <Text className="text-sm text-gray-600 ml-2">{menu.SideDish}</Text>
                  </View>
                )}
                {menu.Soup && (
                  <View className="flex-row items-center mb-1">
                    <MaterialIcons name="soup-kitchen" size={14} color="#9e9e9e" />
                    <Text className="text-sm text-gray-600 ml-2">{menu.Soup}</Text>
                  </View>
                )}
                {menu.Dessert && (
                  <View className="flex-row items-center mb-1">
                    <MaterialIcons name="cake" size={14} color="#9e9e9e" />
                    <Text className="text-sm text-gray-600 ml-2">{menu.Dessert}</Text>
                  </View>
                )}
                {menu.Calories && (
                  <View className="flex-row items-center">
                    <MaterialIcons name="local-fire-department" size={14} color="#9e9e9e" />
                    <Text className="text-sm text-gray-600 ml-2">{menu.Calories} kalori</Text>
                  </View>
                )}
              </View>
            </Card>
          ))
        ) : (
          <View className="py-12 items-center">
            <MaterialIcons name="restaurant-menu" size={64} color="#d1d5db" />
            <Text className="text-gray-500 mt-4 text-lg">Menü bulunamadı</Text>
            <Text className="text-gray-400 mt-2">Yeni menü eklemek için + butonuna tıklayın</Text>
          </View>
        )}
      </View>
    </ScrollView>
  );
}
