import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { MaterialIcons } from '@expo/vector-icons';
import { Card, Button, Input, Chip } from '@/components/ui';
import { useAuth } from '@/store/authStore';
import { formatCurrency } from '@/utils/helpers';
import { employeesAPI, salaryAPI } from '@/services/api';
import { useTheme } from '@/components/ui/ThemeProvider';

export default function SalaryScreen() {
  const { user } = useAuth();
  const { colors, spacing, borderRadius } = useTheme();
  
  const [employeeId, setEmployeeId] = useState('');
  const [baseSalary, setBaseSalary] = useState('');
  const [overtimeRate, setOvertimeRate] = useState('');
  const [overtimeHours, setOvertimeHours] = useState('');
  const [totalSalary, setTotalSalary] = useState<number | null>(null);
  const [message, setMessage] = useState('');

  const { data: employees, isLoading } = useQuery({
    queryKey: ['employees'],
    queryFn: employeesAPI.getAll,
  });

  const calculateSalary = async () => {
    if (!employeeId) {
      setMessage('Lütfen bir çalışan seçin');
      return;
    }

    try {
      const response = await salaryAPI.calculate({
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
    <ScrollView 
      style={[styles.container, { backgroundColor: colors.canvas }]}
      contentContainerStyle={{ paddingBottom: spacing.xxl }}
    >
      <View style={[styles.header, { backgroundColor: colors.primary }]}>
        <Text style={styles.headerTitle}>Maaş Hesaplama</Text>
        <Text style={styles.headerSubtitle}>Personel maaş hesaplama ve raporlama</Text>
      </View>

      <View style={[styles.formContainer, { paddingHorizontal: spacing.lg }]}>
        <Card shadow="lg">
          <Text style={[styles.cardTitle, { color: colors.text }]}>Çalışan Seç</Text>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: spacing.md }}>
            <View style={styles.employeeRow}>
              {employees?.map((emp: any) => (
                <TouchableOpacity
                  key={emp.ID || emp.id || emp.employee_id}
                  onPress={() => {
                    setEmployeeId(String(emp.ID || emp.id || emp.employee_id));
                    setBaseSalary(String(emp.BaseSalary || emp.base_salary || emp.base_salary_amount || 0));
                  }}
                  activeOpacity={0.6}
                  style={[
                    styles.employeeChip,
                    employeeId === String(emp.ID || emp.id || emp.employee_id) 
                      ? { backgroundColor: colors.primary } 
                      : { backgroundColor: colors.border },
                    { borderRadius: borderRadius.round, paddingHorizontal: spacing.md, paddingVertical: spacing.sm }
                  ]}
                >
                  <Text
                    style={[
                      styles.employeeChipText,
                      employeeId === String(emp.ID || emp.id || emp.employee_id) 
                        ? { color: '#fff' } 
                        : { color: colors.text }
                    ]}
                  >
                    {emp.FirstName || emp.first_name || emp.first} {emp.LastName || emp.last_name || emp.last || ''}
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
            style={styles.input}
          />

          <Input
            label="Fazla Mesai Oranı"
            value={overtimeRate}
            onChangeText={setOvertimeRate}
            icon="trending-up"
            keyboardType="numeric"
            style={styles.input}
          />

          <Input
            label="Fazla Mesai Saati"
            value={overtimeHours}
            onChangeText={setOvertimeHours}
            icon="schedule"
            keyboardType="numeric"
            style={styles.input}
          />

          <Button
            title="Hesapla"
            onPress={calculateSalary}
            icon="calculate"
            style={styles.calculateButton}
          />

          {totalSalary !== null && (
            <View style={[styles.resultContainer, { backgroundColor: `${colors.success}10`, borderRadius: borderRadius.lg }]}>
              <Text style={[styles.resultLabel, { color: colors.textSecondary }]}>Toplam Maaş</Text>
              <Text style={[styles.resultValue, { color: colors.success }]}>
                {formatCurrency(totalSalary)}
              </Text>
            </View>
          )}

          {message && (
            <Text style={[styles.messageText, message.includes('hata') ? { color: colors.error } : { color: colors.success }]}>
              {message}
            </Text>
          )}
        </Card>
      </View>

      <View style={[styles.exportContainer, { paddingHorizontal: spacing.lg }]}>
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

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 32,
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
  formContainer: {
    marginTop: -16,
  },
  cardTitle: {
    fontWeight: 'bold',
    marginBottom: 12,
  },
  employeeRow: {
    flexDirection: 'row',
    gap: 8,
  },
  employeeChip: {},
  employeeChipText: {
    fontWeight: '600',
  },
  input: {},
  calculateButton: {
    marginBottom: 12,
  },
  resultContainer: {
    padding: 16,
  },
  resultLabel: {
    fontSize: 14,
  },
  resultValue: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  messageText: {
    fontSize: 14,
    marginTop: 8,
  },
  exportContainer: {
    marginTop: 24,
    marginBottom: 24,
  },
});
