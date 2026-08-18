import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { MaterialIcons } from '@expo/vector-icons';
import { Card, Input, Chip, Avatar } from '@/components/ui';
import { employeesAPI } from '@/services/api';
import { formatDate } from '@/utils/helpers';
import { useTheme } from '@/components/ui/ThemeProvider';

export default function EmployeesScreen() {
  const router = useRouter();
  const { colors, spacing, borderRadius } = useTheme();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState<string>('all');

  const { data: employees, isLoading } = useQuery({
    queryKey: ['employees'],
    queryFn: employeesAPI.getAll,
    staleTime: 1000 * 60 * 10, // 10 minutes
  });

  const { data: departments } = useQuery({
    queryKey: ['departments'],
    queryFn: () => fetch('https://pdks.bytebridge.com.tr/api/departments').then(res => res.json()),
    staleTime: 1000 * 60 * 30, // 30 minutes
  });

  const filteredEmployees = employees?.filter((employee: any) => {
    const matchesSearch =
      employee.FirstName?.toLowerCase()?.includes(searchQuery.toLowerCase()) ||
      employee.LastName?.toLowerCase()?.includes(searchQuery.toLowerCase()) ||
      employee.Email?.toLowerCase()?.includes(searchQuery.toLowerCase()) ||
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
    <ScrollView 
      style={[styles.container, { backgroundColor: colors.canvas }]}
      contentContainerStyle={{ paddingBottom: spacing.xxl }}
    >
      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.primary }]}>
        <Text style={styles.headerTitle}>Personel Listesi</Text>
        <Text style={styles.headerSubtitle}>
          Toplam {filteredEmployees?.length || 0} personel
        </Text>
      </View>

      {/* Search and Filter */}
      <View style={[styles.searchContainer, { paddingHorizontal: spacing.lg }]}>
        <Card shadow="md">
          <Input
            placeholder="Personel ara..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            icon="search"
            style={styles.input}
          />

          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.departmentRow}>
              {departmentOptions.map((dept) => (
                <TouchableOpacity
                  key={dept}
                  onPress={() => setSelectedDepartment(dept)}
                  activeOpacity={0.6}
                  style={[
                    styles.departmentChip,
                    selectedDepartment === dept 
                      ? { backgroundColor: colors.primary } 
                      : { backgroundColor: colors.border },
                    { borderRadius: borderRadius.round }
                  ]}
                >
                  <Text
                    style={[
                      styles.departmentChipText,
                      selectedDepartment === dept 
                        ? { color: '#fff' } 
                        : { color: colors.text }
                    ]}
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
      <View style={[styles.employeeList, { paddingHorizontal: spacing.lg }]}>
        {isLoading ? (
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>Yükleniyor...</Text>
          </View>
        ) : filteredEmployees?.length > 0 ? (
          filteredEmployees.map((employee: any, index: number) => (
            <TouchableOpacity
              key={employee.ID || index}
              onPress={() => handleEmployeePress(employee.ID)}
              activeOpacity={0.6}
              style={styles.employeeCard}
            >
              <Card shadow="sm">
                <View style={styles.employeeRow}>
                  <View style={styles.avatar}>
                    <Avatar
                      name={`${employee.FirstName || employee.first_name || employee.first || ''} ${employee.LastName || employee.last_name || employee.last || ''}`}
                      size="large"
                    />
                  </View>
                  <View style={styles.employeeInfo}>
                    <Text style={[styles.employeeName, { color: colors.text }]}>
                      {employee.FirstName || employee.first_name || employee.first || ''} {employee.LastName || employee.last_name || employee.last || ''}
                    </Text>
                    <Text style={[styles.employeePosition, { color: colors.textSecondary }]}>{employee.Position || employee.position || employee.job_title || '-'}</Text>
                    <View style={styles.infoRow}>
                      <MaterialIcons name="business" size={16} color={colors.textSecondary} />
                      <Text style={[styles.infoText, { color: colors.textSecondary }]}>{employee.Department || employee.department || employee.dept || '-'}</Text>
                    </View>
                    <View style={styles.infoRow}>
                      <MaterialIcons name="email" size={16} color={colors.textSecondary} />
                      <Text style={[styles.infoText, { color: colors.textSecondary }]}>{employee.Email || employee.email || employee.email_address || '-'}</Text>
                    </View>
                  </View>
                  <View style={styles.employeeActions}>
                    <Chip
                      label={employee.Status || employee.status || employee.employee_status || 'Aktif'}
                      color={(employee.Status || employee.status || employee.employee_status) === 'Aktif' ? 'success' : 'error'}
                      size="small"
                    />
                    <MaterialIcons name="chevron-right" size={24} color={colors.border} style={styles.chevronIcon} />
                  </View>
                </View>
              </Card>
            </TouchableOpacity>
          ))
        ) : (
          <View style={styles.emptyContainer}>
            <MaterialIcons name="people-outline" size={64} color={colors.border} />
            <Text style={[styles.emptyTitle, { color: colors.textSecondary }]}>Personel bulunamadı</Text>
            <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
              {searchQuery ? 'Arama kriterlerinizi değiştirin' : 'Henüz personel eklenmemiş'}
            </Text>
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
  headerTitle: {
    color: 'white',
    fontSize: 20,
    fontWeight: 'bold',
  },
  headerSubtitle: {
    color: 'rgba(255, 255, 255, 0.8)',
    marginTop: 4,
  },
  searchContainer: {
    marginTop: -16,
  },
  input: {
    marginBottom: 12,
  },
  departmentRow: {
    flexDirection: 'row',
    gap: 8,
  },
  departmentChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  departmentChipText: {
    fontWeight: '600',
  },
  employeeList: {
    marginTop: 24,
    marginBottom: 24,
  },
  loadingContainer: {
    paddingVertical: 32,
    alignItems: 'center',
  },
  loadingText: {},
  employeeCard: {
    marginBottom: 12,
  },
  employeeRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    marginRight: 16,
  },
  employeeInfo: {
    flex: 1,
  },
  employeeName: {
    fontWeight: 'bold',
    fontSize: 18,
  },
  employeePosition: {
    fontSize: 14,
    marginTop: 4,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  infoText: {
    marginLeft: 4,
    fontSize: 14,
  },
  employeeActions: {
    alignItems: 'flex-end',
  },
  chevronIcon: {
    marginTop: 8,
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
