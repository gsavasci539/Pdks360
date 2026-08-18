import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { MaterialIcons } from '@expo/vector-icons';
import { Card, Button, Chip } from '@/components/ui';
import { leaveRequestsAPI } from '@/services/api';
import { formatDate } from '@/utils/helpers';
import { useTheme } from '@/components/ui/ThemeProvider';

export default function LeaveDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const queryClient = useQueryClient();
  const { colors, spacing, borderRadius } = useTheme();

  const { data: leaveRequest, isLoading } = useQuery({
    queryKey: ['leave-request', id],
    queryFn: () => leaveRequestsAPI.getById(id as string),
    enabled: !!id,
  });

  const approveMutation = useMutation({
    mutationFn: () => leaveRequestsAPI.approve(id as string),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leave-request', id] });
      queryClient.invalidateQueries({ queryKey: ['leave-requests'] });
      Alert.alert('Başarılı', 'İzin talebi onaylandı');
    },
    onError: (error: any) => {
      Alert.alert('Hata', error.message || 'İzin onaylanamadı');
    },
  });

  const rejectMutation = useMutation({
    mutationFn: (reason: string) => leaveRequestsAPI.reject(id as string, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leave-request', id] });
      queryClient.invalidateQueries({ queryKey: ['leave-requests'] });
      Alert.alert('Başarılı', 'İzin talebi reddedildi');
    },
    onError: (error: any) => {
      Alert.alert('Hata', error.message || 'İzin reddedilemedi');
    },
  });

  const handleApprove = () => {
    Alert.alert(
      'İzin Onayla',
      'Bu izin talebini onaylamak istediğinize emin misiniz?',
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: 'Onayla',
          onPress: () => approveMutation.mutate(),
        },
      ]
    );
  };

  const handleReject = () => {
    Alert.prompt(
      'İzin Reddet',
      'Reddetme nedenini belirtiniz',
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: 'Reddet',
          onPress: (reason?: string) => {
            if (reason) {
              rejectMutation.mutate(reason);
            }
          },
        },
      ],
      'plain-text'
    );
  };

  const calculateDays = (startDate: string, endDate: string) => {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
    return diffDays;
  };

  if (isLoading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: colors.canvas }]}>
        <Text>Yükleniyor...</Text>
      </View>
    );
  }

  if (!leaveRequest) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: colors.canvas }]}>
        <MaterialIcons name="event-note" size={64} color={colors.border} />
        <Text style={[styles.emptyText, { color: colors.textSecondary }]}>İzin talebi bulunamadı</Text>
      </View>
    );
  }

  const status = leaveRequest.LeaveRequestStatus || leaveRequest.status || 'Pending';
  const isPending = status?.toLowerCase() === 'pending';

  return (
    <ScrollView 
      style={[styles.container, { backgroundColor: colors.canvas }]}
      contentContainerStyle={{ paddingBottom: spacing.xxl }}
    >
      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.primary }]}>
        <TouchableOpacity onPress={() => router.back()} activeOpacity={0.6} style={styles.backButton}>
          <MaterialIcons name="arrow-back" size={24} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>İzin Detayı</Text>
      </View>

      {/* Status Card */}
      <View style={[styles.statusCardContainer, { paddingHorizontal: spacing.lg }]}>
        <Card style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={[styles.cardTitle, { color: colors.text }]}>
              {leaveRequest.LeaveType || leaveRequest.leave_type}
            </Text>
            <Chip
              label={status}
              color={
                status?.toLowerCase() === 'approved'
                  ? 'success'
                  : status?.toLowerCase() === 'rejected'
                  ? 'error'
                  : 'warning'
              }
            />
          </View>

          <View style={styles.infoRow}>
            <MaterialIcons name="person" size={16} color={colors.textSecondary} />
            <Text style={[styles.infoText, { color: colors.textSecondary }]}>
              {leaveRequest.FirstName} {leaveRequest.LastName}
            </Text>
          </View>

          <View style={styles.infoRow}>
            <MaterialIcons name="business" size={16} color={colors.textSecondary} />
            <Text style={[styles.infoText, { color: colors.textSecondary }]}>{leaveRequest.Department || '-'}</Text>
          </View>
        </Card>
      </View>

      {/* Leave Details */}
      <View style={styles.sectionContainer}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>İzin Bilgileri</Text>
        <Card shadow="sm">
          <View style={styles.detailRow}>
            <View style={[styles.detailIcon, { backgroundColor: `${colors.info}20`, borderRadius: borderRadius.round }]}>
              <MaterialIcons name="event" size={20} color={colors.info} />
            </View>
            <View style={styles.detailContent}>
              <Text style={[styles.detailLabel, { color: colors.textSecondary }]}>Başlangıç Tarihi</Text>
              <Text style={[styles.detailValue, { color: colors.text }]}>
                {formatDate(leaveRequest.StartDate)}
              </Text>
            </View>
          </View>

          <View style={styles.detailRow}>
            <View style={[styles.detailIcon, { backgroundColor: `${colors.error}20`, borderRadius: borderRadius.round }]}>
              <MaterialIcons name="event" size={20} color={colors.error} />
            </View>
            <View style={styles.detailContent}>
              <Text style={[styles.detailLabel, { color: colors.textSecondary }]}>Bitiş Tarihi</Text>
              <Text style={[styles.detailValue, { color: colors.text }]}>
                {formatDate(leaveRequest.EndDate)}
              </Text>
            </View>
          </View>

          <View style={styles.detailRow}>
            <View style={[styles.detailIcon, { backgroundColor: `${colors.success}20`, borderRadius: borderRadius.round }]}>
              <MaterialIcons name="schedule" size={20} color={colors.success} />
            </View>
            <View style={styles.detailContent}>
              <Text style={[styles.detailLabel, { color: colors.textSecondary }]}>Toplam Gün</Text>
              <Text style={[styles.detailValue, { color: colors.text }]}>
                {calculateDays(leaveRequest.StartDate, leaveRequest.EndDate)} gün
              </Text>
            </View>
          </View>

          <View style={styles.detailRow}>
            <View style={[styles.detailIcon, { backgroundColor: `${colors.warning}20`, borderRadius: borderRadius.round }]}>
              <MaterialIcons name="access-time" size={20} color={colors.warning} />
            </View>
            <View style={styles.detailContent}>
              <Text style={[styles.detailLabel, { color: colors.textSecondary }]}>Oluşturulma Tarihi</Text>
              <Text style={[styles.detailValue, { color: colors.text }]}>
                {formatDate(leaveRequest.CreatedAt)}
              </Text>
            </View>
          </View>
        </Card>
      </View>

      {/* Reason */}
      {leaveRequest.Reason && (
        <View style={[styles.sectionContainer, { paddingHorizontal: spacing.lg }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>İzin Nedeni</Text>
          <Card shadow="sm">
            <Text style={[styles.reasonText, { color: colors.text }]}>{leaveRequest.Reason}</Text>
          </Card>
        </View>
      )}

      {/* Actions */}
      {isPending && (
        <View style={[styles.actionsContainer, { paddingHorizontal: spacing.lg }]}>
          <View style={styles.buttonRow}>
            <Button
              title="Onayla"
              icon="check"
              onPress={handleApprove}
              loading={approveMutation.isPending}
              style={styles.button}
            />
            <Button
              title="Reddet"
              icon="close"
              color={colors.error}
              variant="outlined"
              onPress={handleReject}
              loading={rejectMutation.isPending}
              style={styles.button}
            />
          </View>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    marginTop: 16,
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 32,
  },
  backButton: {
    marginBottom: 16,
  },
  headerTitle: {
    color: 'white',
    fontSize: 20,
    fontWeight: 'bold',
  },
  statusCardContainer: {
    marginTop: -16,
  },
  card: {},
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  cardTitle: {
    fontWeight: 'bold',
    fontSize: 18,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  infoText: {
    marginLeft: 8,
  },
  sectionContainer: {
    marginTop: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  detailIcon: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  detailContent: {
    marginLeft: 12,
    flex: 1,
  },
  detailLabel: {
    fontSize: 14,
  },
  detailValue: {
    fontWeight: '600',
  },
  reasonText: {},
  actionsContainer: {
    marginTop: 24,
    marginBottom: 24,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
  },
  button: {
    flex: 1,
  },
});
