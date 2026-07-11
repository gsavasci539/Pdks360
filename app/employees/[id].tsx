import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { MaterialIcons } from '@expo/vector-icons';
import { Card, Button, Avatar, Chip } from '@/components/ui';
import { employeesAPI } from '@/services/api';
import { formatDate, formatCurrency, calculateAge } from '@/utils/helpers';

export default function EmployeeDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();

  const { data: employee, isLoading } = useQuery({
    queryKey: ['employee', id],
    queryFn: () => employeesAPI.getById(id as string),
    enabled: !!id,
  });

  const handleCall = () => {
    if (employee?.Phone) {
      // In a real app, you would use Linking.openURL(`tel:${employee.Phone}`)
      Alert.alert('Arama', `${employee.Phone} numarasını aramak istiyor musunuz?`);
    }
  };

  const handleEmail = () => {
    if (employee?.Email) {
      // In a real app, you would use Linking.openURL(`mailto:${employee.Email}`)
      Alert.alert('E-posta', `${employee.Email} adresine e-posta göndermek istiyor musunuz?`);
    }
  };

  if (isLoading) {
    return (
      <View className="flex-1 bg-gray-50 justify-center items-center">
        <Text className="text-gray-600">Yükleniyor...</Text>
      </View>
    );
  }

  if (!employee) {
    return (
      <View className="flex-1 bg-gray-50 justify-center items-center">
        <MaterialIcons name="person-off" size={64} color="#d1d5db" />
        <Text className="text-gray-500 mt-4">Personel bulunamadı</Text>
      </View>
    );
  }

  return (
    <ScrollView className="flex-1 bg-gray-50">
      {/* Header */}
      <View className="bg-primary-500 p-6 pb-16">
        <TouchableOpacity onPress={() => router.back()} className="mb-4">
          <MaterialIcons name="arrow-back" size={24} color="white" />
        </TouchableOpacity>
        <Text className="text-white text-xl font-bold">Personel Detayı</Text>
      </View>

      {/* Profile Card */}
      <View className="px-4 -mt-12">
        <Card className="p-6 items-center">
          <Avatar
            name={`${employee.FirstName} ${employee.LastName}`}
            size="xlarge"
            className="mb-4"
          />
          <Text className="text-xl font-bold text-gray-900">
            {employee.FirstName} {employee.LastName}
          </Text>
          <Text className="text-gray-600 mt-1">{employee.Position}</Text>
          <Chip
            label={employee.Status || 'Aktif'}
            color={employee.Status === 'Aktif' ? 'success' : 'error'}
            className="mt-3"
          />
        </Card>
      </View>

      {/* Contact Information */}
      <View className="px-4 mt-6">
        <Text className="text-lg font-bold text-gray-900 mb-3">İletişim Bilgileri</Text>
        <Card className="p-4">
          <TouchableOpacity onPress={handleEmail} className="flex-row items-center py-3">
            <View className="w-10 h-10 bg-blue-100 rounded-full items-center justify-center">
              <MaterialIcons name="email" size={20} color="#2196f3" />
            </View>
            <View className="ml-3 flex-1">
              <Text className="text-sm text-gray-600">E-posta</Text>
              <Text className="font-semibold text-gray-900">{employee.Email}</Text>
            </View>
            <MaterialIcons name="chevron-right" size={24} color="#9ca3af" />
          </TouchableOpacity>

          <TouchableOpacity onPress={handleCall} className="flex-row items-center py-3">
            <View className="w-10 h-10 bg-green-100 rounded-full items-center justify-center">
              <MaterialIcons name="phone" size={20} color="#4caf50" />
            </View>
            <View className="ml-3 flex-1">
              <Text className="text-sm text-gray-600">Telefon</Text>
              <Text className="font-semibold text-gray-900">{employee.Phone}</Text>
            </View>
            <MaterialIcons name="chevron-right" size={24} color="#9ca3af" />
          </TouchableOpacity>
        </Card>
      </View>

      {/* Job Information */}
      <View className="px-4 mt-6">
        <Text className="text-lg font-bold text-gray-900 mb-3">İş Bilgileri</Text>
        <Card className="p-4">
          <View className="flex-row items-center py-3">
            <View className="w-10 h-10 bg-purple-100 rounded-full items-center justify-center">
              <MaterialIcons name="business" size={20} color="#9c27b0" />
            </View>
            <View className="ml-3 flex-1">
              <Text className="text-sm text-gray-600">Departman</Text>
              <Text className="font-semibold text-gray-900">{employee.Department}</Text>
            </View>
          </View>

          <View className="flex-row items-center py-3">
            <View className="w-10 h-10 bg-orange-100 rounded-full items-center justify-center">
              <MaterialIcons name="work" size={20} color="#ff9800" />
            </View>
            <View className="ml-3 flex-1">
              <Text className="text-sm text-gray-600">Pozisyon</Text>
              <Text className="font-semibold text-gray-900">{employee.Position}</Text>
            </View>
          </View>

          <View className="flex-row items-center py-3">
            <View className="w-10 h-10 bg-teal-100 rounded-full items-center justify-center">
              <MaterialIcons name="event" size={20} color="#009688" />
            </View>
            <View className="ml-3 flex-1">
              <Text className="text-sm text-gray-600">İşe Giriş Tarihi</Text>
              <Text className="font-semibold text-gray-900">
                {formatDate(employee.HireDate)}
              </Text>
            </View>
          </View>

          <View className="flex-row items-center py-3">
            <View className="w-10 h-10 bg-red-100 rounded-full items-center justify-center">
              <MaterialIcons name="payments" size={20} color="#f44336" />
            </View>
            <View className="ml-3 flex-1">
              <Text className="text-sm text-gray-600">Temel Maaş</Text>
              <Text className="font-semibold text-gray-900">
                {formatCurrency(employee.BaseSalary)}
              </Text>
            </View>
          </View>
        </Card>
      </View>

      {/* RFID Card */}
      {employee.RfidCardID && (
        <View className="px-4 mt-6">
          <Text className="text-lg font-bold text-gray-900 mb-3">RFID Kart</Text>
          <Card className="p-4">
            <View className="flex-row items-center">
              <View className="w-10 h-10 bg-indigo-100 rounded-full items-center justify-center">
                <MaterialIcons name="nfc" size={20} color="#3f51b5" />
              </View>
              <View className="ml-3 flex-1">
                <Text className="text-sm text-gray-600">Kart ID</Text>
                <Text className="font-semibold text-gray-900">{employee.RfidCardID}</Text>
              </View>
            </View>
          </Card>
        </View>
      )}

      {/* Actions */}
      <View className="px-4 mt-6 mb-6">
        <Button
          title="Düzenle"
          icon="edit"
          onPress={() => router.push(`/employees/${id}/edit`)}
          className="mb-3"
        />
        <Button
          title="Personel Sil"
          icon="delete"
          color="#f44336"
          variant="outlined"
          onPress={() => {
            Alert.alert(
              'Personel Sil',
              'Bu personeli silmek istediğinize emin misiniz?',
              [
                { text: 'İptal', style: 'cancel' },
                {
                  text: 'Sil',
                  style: 'destructive',
                  onPress: async () => {
                    try {
                      await employeesAPI.delete(id as string);
                      Alert.alert('Başarılı', 'Personel başarıyla silindi');
                      router.back();
                    } catch (error) {
                      Alert.alert('Hata', 'Personel silinemedi');
                    }
                  },
                },
              ]
            );
          }}
        />
      </View>
    </ScrollView>
  );
}
