import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { MaterialIcons } from '@expo/vector-icons';
import { Card, Button, Input } from '@/components/ui';
import { api } from '@/services/api';
import { useTheme } from '@/components/ui/ThemeProvider';

export default function MealMenuScreen() {
  const queryClient = useQueryClient();
  const { colors, spacing, borderRadius } = useTheme();
  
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
    if (!mealType) return 'restaurant-menu';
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
    <ScrollView 
      style={[styles.container, { backgroundColor: colors.canvas }]}
      contentContainerStyle={{ paddingBottom: spacing.xxl }}
    >
      <View style={[styles.header, { backgroundColor: colors.primary }]}>
        <View style={styles.headerContent}>
          <View>
            <Text style={styles.headerTitle}>Yemek Menüsü</Text>
            <Text style={styles.headerSubtitle}>Günlük yemek menüleri</Text>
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
              {editMode ? 'Menü Güncelle' : 'Yeni Menü'}
            </Text>
            <Input
              label="Tarih"
              value={formData.date}
              onChangeText={(text: string) => setFormData({ ...formData, date: text })}
              icon="calendar-today"
              style={{ marginBottom: spacing.md }}
            />
            <Input
              label="Öğün Tipi"
              value={formData.mealType}
              onChangeText={(text: string) => setFormData({ ...formData, mealType: text })}
              icon="restaurant"
              style={{ marginBottom: spacing.md }}
            />
            <Input
              label="Ana Yemek"
              value={formData.mainCourse}
              onChangeText={(text: string) => setFormData({ ...formData, mainCourse: text })}
              icon="lunch-dining"
              style={{ marginBottom: spacing.md }}
            />
            <Input
              label="Yan Yemek"
              value={formData.sideDish}
              onChangeText={(text: string) => setFormData({ ...formData, sideDish: text })}
              icon="set-meal"
              style={{ marginBottom: spacing.md }}
            />
            <Input
              label="Çorba"
              value={formData.soup}
              onChangeText={(text: string) => setFormData({ ...formData, soup: text })}
              icon="soup-kitchen"
              style={{ marginBottom: spacing.md }}
            />
            <Input
              label="Tatlı"
              value={formData.dessert}
              onChangeText={(text: string) => setFormData({ ...formData, dessert: text })}
              icon="cake"
              style={{ marginBottom: spacing.md }}
            />
            <Input
              label="Kalori"
              value={formData.calories}
              onChangeText={(text: string) => setFormData({ ...formData, calories: text })}
              icon="local-fire-department"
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
          Menüler ({menus?.length || 0})
        </Text>

        {isLoading ? (
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>Yükleniyor...</Text>
          </View>
        ) : menus?.length > 0 ? (
          menus.map((menu: any, index: number) => (
            <Card key={menu.ID || index} shadow="sm">
              <View style={styles.menuHeader}>
                <View style={styles.menuInfo}>
                  <View style={[styles.menuIcon, { backgroundColor: `${colors.warning}20`, borderRadius: borderRadius.round }]}>
                    <MaterialIcons
                      name={getMealIcon(menu.MealType)}
                      size={20}
                      color={colors.warning}
                    />
                  </View>
                  <View style={styles.menuDetails}>
                    <Text style={[styles.menuType, { color: colors.text }]}>{menu.MealType || menu.meal_type || menu.type || '-'}</Text>
                    <Text style={[styles.menuDate, { color: colors.textSecondary }]}>{formatDate(menu.Date || menu.date || menu.menu_date || '-')}</Text>
                  </View>
                </View>
                <View style={styles.menuActions}>
                  <TouchableOpacity onPress={() => handleEdit(menu)} activeOpacity={0.6}>
                    <MaterialIcons name="edit" size={20} color={colors.info} />
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => handleDelete(menu)} activeOpacity={0.6}>
                    <MaterialIcons name="delete" size={20} color={colors.error} />
                  </TouchableOpacity>
                </View>
              </View>

              <View style={[styles.menuContent, { backgroundColor: colors.canvas, borderRadius: borderRadius.lg }]}>
                <View style={styles.menuItem}>
                  <MaterialIcons name="lunch-dining" size={14} color={colors.border} />
                  <Text style={[styles.menuItemText, { color: colors.textSecondary }]}>{menu.MainCourse || menu.main_course || menu.main_dish || '-'}</Text>
                </View>
                {(menu.SideDish || menu.side_dish) && (
                  <View style={styles.menuItem}>
                    <MaterialIcons name="set-meal" size={14} color={colors.border} />
                    <Text style={[styles.menuItemText, { color: colors.textSecondary }]}>{menu.SideDish || menu.side_dish || '-'}</Text>
                  </View>
                )}
                {(menu.Soup || menu.soup) && (
                  <View style={styles.menuItem}>
                    <MaterialIcons name="soup-kitchen" size={14} color={colors.border} />
                    <Text style={[styles.menuItemText, { color: colors.textSecondary }]}>{menu.Soup || menu.soup || '-'}</Text>
                  </View>
                )}
                {(menu.Dessert || menu.dessert) && (
                  <View style={styles.menuItem}>
                    <MaterialIcons name="cake" size={14} color={colors.border} />
                    <Text style={[styles.menuItemText, { color: colors.textSecondary }]}>{menu.Dessert || menu.dessert || '-'}</Text>
                  </View>
                )}
                {(menu.Calories || menu.calories) && (
                  <View style={styles.menuItem}>
                    <MaterialIcons name="local-fire-department" size={14} color={colors.border} />
                    <Text style={[styles.menuItemText, { color: colors.textSecondary }]}>{menu.Calories || menu.calories || 0} kalori</Text>
                  </View>
                )}
              </View>
            </Card>
          ))
        ) : (
          <View style={styles.emptyContainer}>
            <MaterialIcons name="restaurant-menu" size={64} color={colors.border} />
            <Text style={[styles.emptyTitle, { color: colors.textSecondary }]}>Menü bulunamadı</Text>
            <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>Yeni menü eklemek için + butonuna tıklayın</Text>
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
  menuHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  menuInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  menuIcon: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuDetails: {
    marginLeft: 12,
    flex: 1,
  },
  menuType: {
    fontWeight: '600',
  },
  menuDate: {
    fontSize: 14,
  },
  menuActions: {
    flexDirection: 'row',
    gap: 8,
  },
  menuContent: {
    padding: 12,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  menuItemText: {
    fontSize: 14,
    marginLeft: 8,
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
