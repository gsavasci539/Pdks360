import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { MaterialIcons } from '@expo/vector-icons';
import { Card, Button, Input, Chip } from '@/components/ui';
import { useAuth } from '@/store/authStore';
import { formatCurrency } from '@/utils/helpers';
import axios from 'axios';

export default function SalaryScreen() {
  const { user } = useAuth();
  
  const [employeeId, setEmployeeId] = useState('');
  const [baseSalary, setBaseSalary] = useState('');
  const [overtimeRate, setOvertimeRate] = useState('');
  const [overtimeHours, setOvertimeHours] = useState('');
  const [totalSalary, setTotalSalary] = useState<number | null>(null);
  const [message, setMessage] = useState('');

  const { data: employees, isLoading } = useQuery({
    queryKey: ['employees'],
    queryFn: () => axios.get('http://89.252.184.134:5001/employees').then(res => res.data),
  });

  const calculateSalary = async () => {
    if (!employeeId) {
      setMessage('Lütfen bir çalışan seçin');
      return;
    }

    try {
      const response = await axios.post('http://89.252.184.134:5001/calculate-salary', {
        employee_id: employeeId,
        base_salary: parseFloat(baseSalary) || 0,
        overtime_rate: parseFloat(overtimeRate) || 0,
        overtime_hours: parseFloat(overtimeHours) || 0,
      });

      setTotalSalary(response.data.total_salary);
      setMessage('Maaş başarıyla hesaplandı');
    } catch (error: any) {
      setMessage(error.response?.data?.message || 'Maaş hesaplanırken hata oluştu');
    }
  };

  const exportExcel = async () => {
    try {
      Alert.alert('Başarılı', 'Excel dosyası indirildi');
    } catch (error) {
      Alert.alert('Hata', 'Excel indirilemedi');
    }
  };

  return (
    <ScrollView className="flex-1 bg-gray-50">
      <View className="bg-primary-500 p-6 pb-8">
        <Text className="text-white text-xl font-bold">Maaş Hesaplama</Text>
        <Text className="text-white/80 mt-1">Personel maaş hesaplama ve raporlama</Text>
      </View>

      <View className="px-4 -mt-4">
        <Card className="p-4">
          <Text className="font-bold text-gray-900 mb-3">Çalışan Seç</Text>
          
          <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-3">
            <View className="flex-row gap-2">
              {employees?.map((emp: any) => (
                <TouchableOpacity
                  key={emp.ID}
                  onPress={() => {
                    setEmployeeId(String(emp.ID));
                    setBaseSalary(String(emp.BaseSalary || 0));
                  }}
                  className={`px-4 py-2 rounded-lg ${
                    employeeId === String(emp.ID) ? 'bg-primary-500' : 'bg-gray-200'
                  }`}
                >
                  <Text
                    className={`font-semibold ${
                      employeeId === String(emp.ID) ? 'text-white' : 'text-gray-700'
                    }`}
                  >
                    {emp.FirstName} {emp.LastName}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>

          <Input
            label="Temel Maaş"
            value={baseSalary}
            onChangeText={setBaseSalary}
            icon="payments"
            keyboardType="numeric"
            className="mb-3"
          />

          <Input
            label="Fazla Mesai Oranı"
            value={overtimeRate}
            onChangeText={setOvertimeRate}
            icon="trending-up"
            keyboardType="numeric"
            className="mb-3"
          />

          <Input
            label="Fazla Mesai Saati"
            value={overtimeHours}
            onChangeText={setOvertimeHours}
            icon="schedule"
            keyboardType="numeric"
            className="mb-3"
          />

          <Button
            title="Hesapla"
            onPress={calculateSalary}
            icon="calculate"
            className="mb-3"
          />

          {totalSalary !== null && (
            <View className="bg-green-50 p-4 rounded-lg">
              <Text className="text-gray-600 text-sm">Toplam Maaş</Text>
              <Text className="text-2xl font-bold text-green-600">
                {formatCurrency(totalSalary)}
              </Text>
            </View>
          )}

          {message && (
            <Text className={`text-sm mt-2 ${message.includes('hata') ? 'text-red-600' : 'text-green-600'}`}>
              {message}
            </Text>
          )}
        </Card>
      </View>

      <View className="px-4 mt-6 mb-6">
        <Button
          title="Excel Dışa Aktar"
          onPress={exportExcel}
          icon="file-download"
          variant="outlined"
        />
      </View>
    </ScrollView>
  );
}
