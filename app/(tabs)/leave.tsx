import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { MaterialIcons } from '@expo/vector-icons';
import { Card, Button, Chip, Input } from '@/components/ui';
import { leaveRequestsAPI, leaveTypesAPI } from '@/services/api';
import { formatDate } from '@/utils/helpers';
import { useAuth } from '@/store/authStore';
import { useTheme } from '@/components/ui/ThemeProvider';

export default function LeaveScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const { colors, spacing, borderRadius } = useTheme();
  
  const [showRequestForm, setShowRequestForm] = useState(false);
  const [formData, setFormData] = useState({
    leaveType: '',
    startDate: '',
    endDate: '',
    reason: '',
  });
  const [selectedTab, setSelectedTab] = useState<'pending' | 'approved' | 'rejected'>('pending');

  const { data: leaveRequests, isLoading } = useQuery({
    queryKey: ['leave-requests'],
    queryFn: leaveRequestsAPI.getAll,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });

  const { data: leaveTypes } = useQuery({
    queryKey: ['leave-types'],
    queryFn: leaveTypesAPI.getAll,
    staleTime: 1000 * 60 * 60, // 1 hour
  });

  const requestMutation = useMutation({
    mutationFn: leaveRequestsAPI.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leave-requests'] });
      setShowRequestForm(false);
      setFormData({ leaveType: '', startDate: '', endDate: '', reason: '' });
      Alert.alert('Başarılı', 'İzin talebiniz başarıyla oluşturuldu');
    },
    onError: (error: any) => {
      Alert.alert('Hata', error.message || 'İzin talebi oluşturulamadı');
    },
  });

  const handleSubmitRequest = () => {
    if (!formData.leaveType || !formData.startDate || !formData.endDate) {
      Alert.alert('Eksik Bilgi', 'Lütfen tüm zorunlu alanları doldurunuz');
      return;
    }

    requestMutation.mutate({
      employeeId: user?.id,
      leaveType: formData.leaveType,
      startDate: formData.startDate,
      endDate: formData.endDate,
      reason: formData.reason,
    });
  };

  const filteredRequests = leaveRequests?.filter((request: any) => {
    const status = request.LeaveRequestStatus || request.status || 'Pending';
    if (!status) return false;
    return status.toLowerCase() === selectedTab;
  });

  const calculateDays = (startDate: string, endDate: string) => {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
    return diffDays;
  };

  return (
    <ScrollView 
      style={[styles.container, { backgroundColor: colors.canvas }]}
      contentContainerStyle={{ paddingBottom: spacing.xxl }}
    >
      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.primary }]}>
        <View style={styles.headerContent}>
          <View>
            <Text style={styles.headerTitle}>İzin Yönetimi</Text>
            <Text style={styles.headerSubtitle}>İzin talepleri ve onaylar</Text>
          </View>
          <TouchableOpacity
            onPress={() => setShowRequestForm(!showRequestForm)}
            activeOpacity={0.6}
            style={[styles.addButton, { borderRadius: borderRadius.lg }]}
          >
            <MaterialIcons name="add" size={24} color="white" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Request Form */}
      {showRequestForm && (
        <View style={[styles.formContainer, { paddingHorizontal: spacing.lg }]}>
          <Card shadow="lg">
            <Text style={[styles.cardTitle, { color: colors.text }]}>Yeni İzin Talebi</Text>
            
            <View style={[styles.formField, { marginBottom: spacing.md }]}>
              <Text style={[styles.fieldLabel, { color: colors.textSecondary, marginBottom: spacing.sm }]}>İzin Türü</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View style={styles.leaveTypeRow}>
                  {leaveTypes?.map((type: any) => (
                    <TouchableOpacity
                      key={type.ID}
                      onPress={() => setFormData({ ...formData, leaveType: type.Name })}
                      activeOpacity={0.6}
                      style={[
                        styles.leaveTypeButton,
                        formData.leaveType === (type.Name || type.name || type.leave_type) 
                          ? { backgroundColor: colors.primary } 
                          : { backgroundColor: colors.border },
                        { borderRadius: borderRadius.lg, paddingHorizontal: spacing.md, paddingVertical: spacing.sm }
                      ]}
                    >
                      <Text
                        style={[
                          styles.leaveTypeButtonText,
                          formData.leaveType === (type.Name || type.name || type.leave_type) 
                            ? { color: '#fff' } 
                            : { color: colors.text }
                        ]}
                      >
                        {type.Name || type.name || type.leave_type || '-'}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </ScrollView>
            </View>

            <Input
              label="Başlangıç Tarihi"
              placeholder="yyyy-MM-DD"
              value={formData.startDate}
              onChangeText={(text) => setFormData({ ...formData, startDate: text })}
              icon="event"
              style={{ marginBottom: spacing.md }}
            />

            <Input
              label="Bitiş Tarihi"
              placeholder="yyyy-MM-DD"
              value={formData.endDate}
              onChangeText={(text) => setFormData({ ...formData, endDate: text })}
              icon="event"
              style={{ marginBottom: spacing.md }}
            />

            <Input
              label="Açıklama"
              placeholder="İzin nedeni..."
              value={formData.reason}
              onChangeText={(text) => setFormData({ ...formData, reason: text })}
              icon="description"
              multiline
              numberOfLines={3}
              style={{ marginBottom: spacing.md }}
            />

            <View style={[styles.buttonRow, { marginTop: spacing.xxl }]}>
              <Button
                title="İptal"
                onPress={() => setShowRequestForm(false)}
                variant="outlined"
                style={styles.button}
              />
              <Button
                title="Talep Oluştur"
                onPress={handleSubmitRequest}
                loading={requestMutation.isPending}
                style={styles.button}
              />
            </View>
          </Card>
        </View>
      )}

      {/* Status Tabs */}
      <View style={[styles.tabsContainer, { paddingHorizontal: spacing.lg }]}>
        <View style={styles.tabRow}>
          {(['pending', 'approved', 'rejected'] as const).map((status) => (
            <TouchableOpacity
              key={status}
              onPress={() => setSelectedTab(status)}
              activeOpacity={0.6}
              style={[
                styles.tabButton,
                selectedTab === status 
                  ? { backgroundColor: colors.primary } 
                  : { backgroundColor: colors.border },
                { borderRadius: borderRadius.lg, paddingVertical: spacing.sm, paddingHorizontal: spacing.md }
              ]}
            >
              <Text
                style={[
                  styles.tabButtonText,
                  selectedTab === status 
                    ? { color: '#fff' } 
                    : { color: colors.text }
                ]}
              >
                {status === 'pending' ? 'Bekleyen' : status === 'approved' ? 'Onaylanan' : 'Reddedilen'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Leave Requests List */}
      <View style={[styles.listContainer, { paddingHorizontal: spacing.lg }]}>
        {isLoading ? (
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>Yükleniyor...</Text>
          </View>
        ) : filteredRequests?.length > 0 ? (
          filteredRequests.map((request: any, index: number) => (
            <TouchableOpacity
              key={request.RequestID || index}
              onPress={() => router.push(`/leave/${request.RequestID}`)}
              activeOpacity={0.6}
              style={styles.requestCard}
            >
              <Card shadow="sm">
                <View style={styles.requestHeader}>
                  <View style={styles.requestInfo}>
                    <Text style={[styles.requestTitle, { color: colors.text }]}>
                      {request.LeaveType || request.leave_type}
                    </Text>
                    <Text style={[styles.requestEmployee, { color: colors.textSecondary }]}>
                      {request.FirstName} {request.LastName}
                    </Text>
                  </View>
                  <Chip
                    label={
                      request.LeaveRequestStatus || request.status || 'Pending'
                    }
                    color={
                      (request.LeaveRequestStatus || request.status || 'Pending')?.toLowerCase() === 'approved'
                        ? 'success'
                        : (request.LeaveRequestStatus || request.status || 'Pending')?.toLowerCase() === 'rejected'
                        ? 'error'
                        : 'warning'
                    }
                    size="small"
                  />
                </View>

                <View style={styles.requestMeta}>
                  <MaterialIcons name="event" size={16} color={colors.textSecondary} />
                  <Text style={[styles.requestMetaText, { color: colors.textSecondary }]}>
                    {formatDate(request.StartDate)} - {formatDate(request.EndDate)}
                  </Text>
                </View>

                <View style={styles.requestMeta}>
                  <MaterialIcons name="schedule" size={16} color={colors.textSecondary} />
                  <Text style={[styles.requestMetaText, { color: colors.textSecondary }]}>
                    {calculateDays(request.StartDate, request.EndDate)} gün
                  </Text>
                </View>

                {request.Reason && (
                  <View style={[styles.requestReason, { borderTopColor: colors.border }]}>
                    <Text style={[styles.requestReasonText, { color: colors.textSecondary }]}>{request.Reason}</Text>
                  </View>
                )}
              </Card>
            </TouchableOpacity>
          ))
        ) : (
          <View style={styles.emptyContainer}>
            <MaterialIcons name="event-note" size={64} color={colors.border} />
            <Text style={[styles.emptyTitle, { color: colors.textSecondary }]}>
              {selectedTab === 'pending' ? 'Bekleyen izin talebi yok' : 
               selectedTab === 'approved' ? 'Onaylanan izin talebi yok' : 
               'Reddedilen izin talebi yok'}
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
  formField: {},
  fieldLabel: {
    fontSize: 14,
  },
  leaveTypeRow: {
    flexDirection: 'row',
    gap: 8,
  },
  leaveTypeButton: {},
  leaveTypeButtonText: {
    fontWeight: '600',
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
  },
  button: {
    flex: 1,
  },
  tabsContainer: {
    marginTop: 24,
  },
  tabRow: {
    flexDirection: 'row',
    gap: 8,
  },
  tabButton: {
    flex: 1,
  },
  tabButtonText: {
    textAlign: 'center',
    fontWeight: '600',
  },
  listContainer: {
    marginTop: 16,
    marginBottom: 24,
  },
  loadingContainer: {
    paddingVertical: 32,
    alignItems: 'center',
  },
  loadingText: {},
  requestCard: {
    marginBottom: 12,
  },
  requestHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  requestInfo: {
    flex: 1,
  },
  requestTitle: {
    fontWeight: 'bold',
    fontSize: 18,
  },
  requestEmployee: {
    fontSize: 14,
    marginTop: 4,
  },
  requestMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  requestMetaText: {
    marginLeft: 8,
    fontSize: 14,
  },
  requestReason: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
  },
  requestReasonText: {
    fontSize: 14,
  },
  emptyContainer: {
    paddingVertical: 48,
    alignItems: 'center',
  },
  emptyTitle: {
    marginTop: 16,
    fontSize: 18,
  },
});
