import React from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { Card } from '@/components/ui';

export default function AdminScreen() {
  const router = useRouter();

  const adminSections = [
    {
      id: 'users',
      title: 'Kullanıcı Yönetimi',
      description: 'Sistem kullanıcılarını yönetin',
      icon: 'people',
      color: '#2196f3',
      route: '/admin/users',
    },
    {
      id: 'roles',
      title: 'Rol Yönetimi',
      description: 'Kullanıcı rollerini ve yetkileri yönetin',
      icon: 'admin-panel-settings',
      color: '#9c27b0',
      route: '/admin/roles',
    },
    {
      id: 'companies',
      title: 'Şirket Yönetimi',
      description: 'Şirket bilgilerini yönetin',
      icon: 'business',
      color: '#4caf50',
      route: '/admin/companies',
    },
    {
      id: 'departments',
      title: 'Departman Yönetimi',
      description: 'Departmanları yönetin',
      icon: 'account-tree',
      color: '#ff9800',
      route: '/admin/departments',
    },
    {
      id: 'branches',
      title: 'Şube Yönetimi',
      description: 'Şubeleri yönetin',
      icon: 'location-city',
      color: '#f44336',
      route: '/admin/branches',
    },
    {
      id: 'system',
      title: 'Sistem Ayarları',
      description: 'Genel sistem ayarlarını yönetin',
      icon: 'settings',
      color: '#607d8b',
      route: '/admin/settings',
    },
    {
      id: 'logs',
      title: 'Sistem Logları',
      description: 'Sistem loglarını görüntüleyin',
      icon: 'description',
      color: '#795548',
      route: '/admin/logs',
    },
    {
      id: 'audit',
      title: 'Denetim Logları',
      description: 'Kullanıcı işlemlerini izleyin',
      icon: 'verified-user',
      color: '#3f51b5',
      route: '/admin/audit',
    },
  ];

  return (
    <ScrollView className="flex-1 bg-gray-50">
      {/* Header */}
      <View className="bg-primary-500 p-6 pb-8">
        <Text className="text-white text-xl font-bold">Yönetici Paneli</Text>
        <Text className="text-white/80 mt-1">Sistem yönetimi ve ayarları</Text>
      </View>

      {/* Quick Stats */}
      <View className="px-4 -mt-4">
        <Card className="p-4">
          <View className="flex-row justify-between">
            <View className="flex-1 items-center">
              <Text className="text-2xl font-bold text-primary-600">24</Text>
              <Text className="text-sm text-gray-600 mt-1">Aktif Kullanıcı</Text>
            </View>
            <View className="w-px bg-gray-200" />
            <View className="flex-1 items-center">
              <Text className="text-2xl font-bold text-green-600">156</Text>
              <Text className="text-sm text-gray-600 mt-1">Toplam Personel</Text>
            </View>
            <View className="w-px bg-gray-200" />
            <View className="flex-1 items-center">
              <Text className="text-2xl font-bold text-orange-600">8</Text>
              <Text className="text-sm text-gray-600 mt-1">Departman</Text>
            </View>
          </View>
        </Card>
      </View>

      {/* Admin Sections */}
      <View className="px-4 mt-6 mb-6">
        <Text className="text-lg font-bold text-gray-900 mb-3">Yönetim Araçları</Text>
        
        {adminSections.map((section) => (
          <TouchableOpacity
            key={section.id}
            onPress={() => router.push(section.route)}
            className="mb-3"
          >
            <Card className="p-4">
              <View className="flex-row items-center">
                <View
                  className="w-12 h-12 rounded-full items-center justify-center"
                  style={{ backgroundColor: `${section.color}20` }}
                >
                  <MaterialIcons name={section.icon as any} size={24} color={section.color} />
                </View>
                <View className="ml-4 flex-1">
                  <Text className="font-bold text-gray-900">{section.title}</Text>
                  <Text className="text-gray-600 text-sm mt-1">{section.description}</Text>
                </View>
                <MaterialIcons name="chevron-right" size={24} color="#9ca3af" />
              </View>
            </Card>
          </TouchableOpacity>
        ))}
      </View>

      {/* System Info */}
      <View className="px-4 mb-6">
        <Card className="p-4">
          <Text className="font-bold text-gray-900 mb-3">Sistem Bilgileri</Text>
          <View className="flex-row justify-between py-2 border-b border-gray-100">
            <Text className="text-gray-600">Sürüm</Text>
            <Text className="font-semibold text-gray-900">1.0.0</Text>
          </View>
          <View className="flex-row justify-between py-2 border-b border-gray-100">
            <Text className="text-gray-600">Son Güncelleme</Text>
            <Text className="font-semibold text-gray-900">11 Temmuz 2026</Text>
          </View>
          <View className="flex-row justify-between py-2">
            <Text className="text-gray-600">Database</Text>
            <Text className="font-semibold text-gray-900">PostgreSQL</Text>
          </View>
        </Card>
      </View>
    </ScrollView>
  );
}
