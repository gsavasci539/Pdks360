import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { MaterialIcons } from '@expo/vector-icons';
import { Card, Input, Chip, Avatar } from '@/components/ui';
import { employeesAPI } from '@/services/api';
import { formatDate } from '@/utils/helpers';

export default function EmployeesScreen() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState<string>('all');

  const { data: employees, isLoading } = useQuery({
    queryKey: ['employees'],
    queryFn: employeesAPI.getAll,
    staleTime: 1000 * 60 * 10, // 10 minutes
  });

  const { data: departments } = useQuery({
    queryKey: ['departments'],
    queryFn: () => fetch('http://89.252.184.134:5001/departments').then(res => res.json()),
    staleTime: 1000 * 60 * 30, // 30 minutes
  });

  const filteredEmployees = employees?.filter((employee: any) => {
    const matchesSearch =
      employee.FirstName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      employee.LastName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      employee.Email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      employee.Phone?.includes(searchQuery);

    const matchesDepartment =
      selectedDepartment === 'all' || employee.Department === selectedDepartment;

    return matchesSearch && matchesDepartment;
  });

  const departmentOptions = ['all', ...(departments?.map((d: any) => d.name) || [])];

  const handleEmployeePress = (employeeId: string) => {
    router.push(`/employees/${employeeId}`);
  };

  return (
    <ScrollView className="flex-1 bg-gray-50">
      {/* Header */}
      <View className="bg-primary-500 p-6 pb-8">
        <Text className="text-white text-xl font-bold">Personel Listesi</Text>
        <Text className="text-white/80 mt-1">
          Toplam {filteredEmployees?.length || 0} personel
        </Text>
      </View>

      {/* Search and Filter */}
      <View className="px-4 -mt-4">
        <Card className="p-4">
          <Input
            placeholder="Personel ara..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            icon="search"
            className="mb-3"
          />

          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View className="flex-row gap-2">
              {departmentOptions.map((dept) => (
                <TouchableOpacity
                  key={dept}
                  onPress={() => setSelectedDepartment(dept)}
                  className={`px-4 py-2 rounded-full ${
                    selectedDepartment === dept ? 'bg-primary-500' : 'bg-gray-200'
                  }`}
                >
                  <Text
                    className={`font-semibold ${
                      selectedDepartment === dept ? 'text-white' : 'text-gray-700'
                    }`}
                  >
                    {dept === 'all' ? 'Tümü' : dept}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
        </Card>
      </View>

      {/* Employee List */}
      <View className="px-4 mt-6 mb-6">
        {isLoading ? (
          <View className="py-8 items-center">
            <Text className="text-gray-600">Yükleniyor...</Text>
          </View>
        ) : filteredEmployees?.length > 0 ? (
          filteredEmployees.map((employee: any, index: number) => (
            <TouchableOpacity
              key={employee.ID || index}
              onPress={() => handleEmployeePress(employee.ID)}
              className="mb-3"
            >
              <Card className="p-4">
                <View className="flex-row items-center">
                  <Avatar
                    name={`${employee.FirstName} ${employee.LastName}`}
                    size="large"
                    className="mr-4"
                  />
                  <View className="flex-1">
                    <Text className="font-bold text-gray-900 text-lg">
                      {employee.FirstName} {employee.LastName}
                    </Text>
                    <Text className="text-gray-600 text-sm mt-1">{employee.Position}</Text>
                    <View className="flex-row items-center mt-2">
                      <MaterialIcons name="business" size={16} color="#6b7280" />
                      <Text className="ml-1 text-sm text-gray-600">{employee.Department}</Text>
                    </View>
                    <View className="flex-row items-center mt-1">
                      <MaterialIcons name="email" size={16} color="#6b7280" />
                      <Text className="ml-1 text-sm text-gray-600">{employee.Email}</Text>
                    </View>
                  </View>
                  <View className="items-end">
                    <Chip
                      label={employee.Status || 'Aktif'}
                      color={employee.Status === 'Aktif' ? 'success' : 'error'}
                      size="small"
                    />
                    <MaterialIcons name="chevron-right" size={24} color="#9ca3af" className="mt-2" />
                  </View>
                </View>
              </Card>
            </TouchableOpacity>
          ))
        ) : (
          <View className="py-12 items-center">
            <MaterialIcons name="people-outline" size={64} color="#d1d5db" />
            <Text className="text-gray-500 mt-4 text-lg">Personel bulunamadı</Text>
            <Text className="text-gray-400 mt-2">
              {searchQuery ? 'Arama kriterlerinizi değiştirin' : 'Henüz personel eklenmemiş'}
            </Text>
          </View>
        )}
      </View>
    </ScrollView>
  );
}
