import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { MaterialIcons } from '@expo/vector-icons';
import { Card, Button } from '@/components/ui';
import { api } from '@/services/api';
import { useTheme } from '@/components/ui/ThemeProvider';

export default function LeaveApprovalScreen() {
  const queryClient = useQueryClient();
  const { colors, spacing, borderRadius } = useTheme();
  const [filter, setFilter] = useState('pending');

  const { data: requests, isLoading } = useQuery({
    queryKey: ['leave-requests', filter],
    queryFn: () => api.get(`/leave-requests?status=${filter}`),
  });

  const approveMutation = useMutation({
    mutationFn: (id: string) => api.put(`/leave-requests/${id}/approve`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leave-requests'] });
      Alert.alert('Başarılı', 'İzin onaylandı');
    },
    onError: (error: any) => {
      Alert.alert('Hata', error.message || 'İzin onaylanamadı');
    },
  });

  const rejectMutation = useMutation({
    mutationFn: (id: string) => api.put(`/leave-requests/${id}/reject`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leave-requests'] });
      Alert.alert('Başarılı', 'İzin reddedildi');
    },
    onError: (error: any) => {
      Alert.alert('Hata', error.message || 'İzin reddedilemedi');
    },
  });

  const handleApprove = (request: any) => {
    Alert.alert(
      'İzin Onayla',
      `${request.EmployeeName} kullanıcısının izin talebini onaylamak istediğinize emin misiniz?`,
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: 'Onayla',
          onPress: () => approveMutation.mutate(request.ID),
        },
      ]
    );
  };

  const handleReject = (request: any) => {
    Alert.alert(
      'İzin Reddet',
      `${request.EmployeeName} kullanıcısının izin talebini reddetmek istediğinize emin misiniz?`,
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: 'Reddet',
          style: 'destructive',
          onPress: () => rejectMutation.mutate(request.ID),
        },
      ]
    );
  };

  const getStatusColor = (status: string) => {
    if (!status) return colors.textSecondary;
    switch (status.toLowerCase()) {
      case 'approved':
        return colors.success;
      case 'rejected':
        return colors.error;
      case 'pending':
        return colors.warning;
      default:
        return colors.textSecondary;
    }
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('tr-TR');
  };

  return (
    <ScrollView 
      style={[styles.container, { backgroundColor: colors.canvas }]}
      contentContainerStyle={{ paddingBottom: spacing.xxl }}
    >
      <View style={[styles.header, { backgroundColor: colors.primary }]}>
        <View>
          <Text style={styles.headerTitle}>İzin Onay Sistemi</Text>
          <Text style={styles.headerSubtitle}>İzin talep onayları</Text>
        </View>
      </View>

      <View style={[styles.contentContainer, { paddingHorizontal: spacing.lg }]}>
        <View style={styles.filterRow}>
          {['pending', 'approved', 'rejected'].map((status) => (
            <TouchableOpacity
              key={status}
              onPress={() => setFilter(status)}
              activeOpacity={0.6}
              style={[
                styles.filterButton,
                filter === status 
                  ? { backgroundColor: colors.primary } 
                  : { backgroundColor: colors.border },
                { borderRadius: borderRadius.round, paddingHorizontal: spacing.md, paddingVertical: spacing.sm }
              ]}
            >
              <Text
                style={[
                  styles.filterButtonText,
                  filter === status 
                    ? { color: '#fff' } 
                    : { color: colors.text }
                ]}
              >
                {status === 'pending' ? 'Bekleyen' : status === 'approved' ? 'Onaylanan' : 'Reddedilen'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={[styles.listTitle, { color: colors.text }]}>
          İzin Talepleri ({requests?.length || 0})
        </Text>

        {isLoading ? (
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>Yükleniyor...</Text>
          </View>
        ) : requests?.length > 0 ? (
          requests.map((request: any, index: number) => (
            <Card key={request.ID || index} shadow="sm">
              <View style={styles.requestHeader}>
                <View style={styles.requestInfo}>
                  <View style={[styles.requestIcon, { backgroundColor: `${colors.info}20`, borderRadius: borderRadius.round }]}>
                    <MaterialIcons name="person" size={20} color={colors.info} />
                  </View>
                  <View style={styles.requestDetails}>
                    <Text style={[styles.requestName, { color: colors.text }]}>{request.EmployeeName || request.employee_name || request.employee || 'Bilinmeyen Çalışan'}</Text>
                    <Text style={[styles.requestType, { color: colors.textSecondary }]}>{request.LeaveType || request.leave_type || request.type || '-'}</Text>
                  </View>
                </View>
                <View
                  style={[styles.statusBadge, { backgroundColor: `${getStatusColor(request.Status || request.status)}20`, borderRadius: borderRadius.round }]}
                >
                  <Text
                    style={[styles.statusBadgeText, { color: getStatusColor(request.Status || request.status) }]}
                  >
                    {request.Status || request.status || '-'}
                  </Text>
                </View>
              </View>

              <View style={[styles.requestDetailsSection, { backgroundColor: colors.border, borderRadius: borderRadius.lg, padding: spacing.md, marginBottom: spacing.md }]}>
                <View style={styles.detailRow}>
                  <MaterialIcons name="calendar-today" size={14} color={colors.border} />
                  <Text style={[styles.detailText, { color: colors.textSecondary }]}>
                    {formatDate(request.StartDate || request.start_date || '-')} - {formatDate(request.EndDate || request.end_date || '-')}
                  </Text>
                </View>
                <View style={styles.detailRow}>
                  <MaterialIcons name="schedule" size={14} color={colors.border} />
                  <Text style={[styles.detailText, { color: colors.textSecondary }]}>
                    {request.TotalDays || request.total_days || request.days || 0} gün
                  </Text>
                </View>
              </View>

              {(request.Reason || request.reason) && (
                <Text style={[styles.reasonText, { color: colors.textSecondary, marginBottom: spacing.md }]}>
                  "{request.Reason || request.reason || '-'}"
                </Text>
              )}

              {filter === 'pending' && (
                <View style={[styles.buttonRow, { marginTop: spacing.xxl }]}>
                  <Button
                    title="Reddet"
                    onPress={() => handleReject(request)}
                    variant="outlined"
                    style={styles.button}
                    color={colors.error}
                  />
                  <Button
                    title="Onayla"
                    onPress={() => handleApprove(request)}
                    loading={approveMutation.isPending}
                    style={styles.button}
                  />
                </View>
              )}
            </Card>
          ))
        ) : (
          <View style={styles.emptyContainer}>
            <MaterialIcons name="event-busy" size={64} color={colors.border} />
            <Text style={[styles.emptyTitle, { color: colors.textSecondary }]}>Talep bulunamadı</Text>
            <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>Seçilen duruma göre talep mevcut değil</Text>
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
  contentContainer: {
    marginTop: 24,
    marginBottom: 24,
  },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  filterButton: {},
  filterButtonText: {
    fontSize: 14,
    fontWeight: '500',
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
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  requestInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  requestIcon: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  requestDetails: {
    marginLeft: 12,
    flex: 1,
  },
  requestName: {
    fontWeight: '600',
  },
  requestType: {
    fontSize: 14,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  statusBadgeText: {
    fontSize: 12,
    fontWeight: '500',
  },
  requestDetailsSection: {},
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  detailText: {
    fontSize: 14,
    marginLeft: 8,
  },
  reasonText: {
    fontSize: 14,
    fontStyle: 'italic',
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 8,
  },
  button: {
    flex: 1,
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
