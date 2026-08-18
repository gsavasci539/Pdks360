import React, { useState, useCallback } from 'react';
import { View, Text, ScrollView, FlatList, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { MaterialIcons } from '@expo/vector-icons';
import { Card, Button, Input, Chip } from '@/components/ui';
import { employeesAPI, overtimeRequestsAPI } from '@/services/api';
import { useTheme } from '@/components/ui/ThemeProvider';

export default function OvertimeScreen() {
  const queryClient = useQueryClient();
  const { colors, spacing, borderRadius } = useTheme();
  
  const [newRequest, setNewRequest] = useState({
    employee: '',
    date: '',
    hours: '',
  });

  const { data: requests, isLoading } = useQuery({
    queryKey: ['overtime-requests'],
    queryFn: overtimeRequestsAPI.getAll,
  });

  const { data: employees } = useQuery({
    queryKey: ['employees'],
    queryFn: employeesAPI.getAll,
  });

  const addMutation = useMutation({
    mutationFn: overtimeRequestsAPI.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['overtime-requests'] });
      setNewRequest({ employee: '', date: '', hours: '' });
      Alert.alert('Başarılı', 'Fazla mesai talebi eklendi');
    },
    onError: (error: any) => {
      Alert.alert('Hata', 'Talep eklenemedi');
    },
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) => overtimeRequestsAPI.updateStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['overtime-requests'] });
    },
  });

  const handleAdd = useCallback(() => {
    if (!newRequest.employee || !newRequest.date || !newRequest.hours) {
      Alert.alert('Hata', 'Lütfen tüm alanları doldurun');
      return;
    }
    addMutation.mutate({ ...newRequest, hours: Number(newRequest.hours) });
  }, [newRequest, addMutation]);

  const handleStatus = useCallback((id: string, status: string) => {
    statusMutation.mutate({ id, status });
  }, [statusMutation]);

  const renderRequestItem = useCallback(({ item }: { item: any }) => (
    <Card key={item.id || item.ID || item.request_id} shadow="sm">
      <View style={styles.requestHeader}>
        <View style={styles.requestInfo}>
          <Text style={[styles.requestEmployee, { color: colors.text }]}>{item.employee || item.Employee || item.employee_name || 'Bilinmeyen Çalışan'}</Text>
          <Text style={[styles.requestDate, { color: colors.textSecondary }]}>{item.date || item.Date || item.request_date || '-'}</Text>
        </View>
        <Chip
          label={item.status || item.Status || item.request_status || '-'}
          color={
            (item.status || item.Status || item.request_status) === 'Onaylandı' ? 'success' :
            (item.status || item.Status || item.request_status) === 'Reddedildi' ? 'error' : 'warning'
          }
        />
      </View>
      <View style={styles.requestDetails}>
        <MaterialIcons name="schedule" size={16} color={colors.border} />
        <Text style={[styles.requestHours, { color: colors.textSecondary }]}>{item.hours || item.Hours || item.request_hours || 0} saat</Text>
      </View>
      {(item.status || item.Status || item.request_status) === 'Bekliyor' && (
        <View style={[styles.actionButtons, { marginTop: spacing.xxl }]}>
          <Button
            title="Onayla"
            onPress={() => handleStatus(item.id || item.ID || item.request_id, 'Onaylandı')}
            color={colors.success}
            style={styles.actionButton}
          />
          <Button
            title="Reddet"
            onPress={() => handleStatus(item.id || item.ID || item.request_id, 'Reddedildi')}
            color={colors.error}
            style={styles.actionButton}
          />
        </View>
      )}
    </Card>
  ), [colors, spacing, handleStatus]);

  return (
    <ScrollView 
      style={[styles.container, { backgroundColor: colors.canvas }]}
      contentContainerStyle={{ paddingBottom: spacing.xxl }}
    >
      <View style={[styles.header, { backgroundColor: colors.primary }]}>
        <Text style={styles.headerTitle}>Fazla Mesai</Text>
        <Text style={styles.headerSubtitle}>Fazla mesai talepleri ve onay</Text>
      </View>

      <View style={[styles.formContainer, { paddingHorizontal: spacing.lg }]}>
        <Card shadow="lg">
          <Text style={[styles.cardTitle, { color: colors.text }]}>Yeni Talep</Text>

          <View style={[styles.employeeSection, { marginBottom: spacing.md }]}>
            <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>Çalışan</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={styles.employeeRow}>
                {employees?.map((emp: any) => (
                  <TouchableOpacity
                    key={emp.ID}
                    onPress={() => setNewRequest({ ...newRequest, employee: String(emp.ID) })}
                    activeOpacity={0.6}
                    style={[
                      styles.employeeChip,
                      newRequest.employee === String(emp.ID) 
                        ? { backgroundColor: colors.primary } 
                        : { backgroundColor: colors.border },
                      { borderRadius: borderRadius.lg, paddingHorizontal: spacing.md, paddingVertical: spacing.sm }
                    ]}
                  >
                    <Text
                      style={[
                        styles.employeeChipText,
                        newRequest.employee === String(emp.ID) 
                          ? { color: '#fff' } 
                          : { color: colors.text }
                      ]}
                    >
                      {emp.FirstName} {emp.LastName}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
          </View>

          <Input
            label="Tarih"
            value={newRequest.date}
            onChangeText={(text) => setNewRequest({ ...newRequest, date: text })}
            icon="event"
            style={{ marginBottom: spacing.md }}
          />

          <Input
            label="Saat"
            value={newRequest.hours}
            onChangeText={(text) => setNewRequest({ ...newRequest, hours: text })}
            icon="schedule"
            keyboardType="numeric"
            style={{ marginBottom: spacing.md }}
          />

          <Button
            title="Talep Ekle"
            onPress={handleAdd}
            loading={addMutation.isPending}
            icon="add"
          />
        </Card>
      </View>

      <View style={[styles.listContainer, { paddingHorizontal: spacing.lg }]}>
        <Text style={[styles.listTitle, { color: colors.text }]}>
          Talepler ({requests?.length || 0})
        </Text>

        {isLoading ? (
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>Yükleniyor...</Text>
          </View>
        ) : requests?.length > 0 ? (
          <FlatList
            data={requests}
            renderItem={renderRequestItem}
            keyExtractor={(item) => String(item.id)}
            contentContainerStyle={{ paddingBottom: spacing.lg }}
          />
        ) : (
          <View style={styles.emptyContainer}>
            <MaterialIcons name="schedule" size={64} color={colors.border} />
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>Talep bulunamadı</Text>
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
  formContainer: {
    marginTop: -16,
  },
  cardTitle: {
    fontWeight: 'bold',
    marginBottom: 12,
  },
  employeeSection: {},
  sectionLabel: {
    fontSize: 14,
    marginBottom: 4,
  },
  employeeRow: {
    flexDirection: 'row',
    gap: 8,
  },
  employeeChip: {},
  employeeChipText: {
    fontWeight: '600',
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
  requestHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  requestInfo: {
    flex: 1,
  },
  requestEmployee: {
    fontWeight: '600',
  },
  requestDate: {
    fontSize: 14,
  },
  requestDetails: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  requestHours: {
    marginLeft: 8,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    flex: 1,
  },
  emptyContainer: {
    paddingVertical: 48,
    alignItems: 'center',
  },
  emptyText: {
    marginTop: 16,
    fontSize: 18,
  },
});
