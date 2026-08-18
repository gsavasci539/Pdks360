import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { MaterialIcons } from '@expo/vector-icons';
import { Card, Button, Avatar, Chip } from '@/components/ui';
import { employeesAPI } from '@/services/api';
import { formatDate, formatCurrency, calculateAge } from '@/utils/helpers';
import { useTheme } from '@/components/ui/ThemeProvider';

export default function EmployeeDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const { colors, spacing, borderRadius } = useTheme();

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
      <View style={[styles.loadingContainer, { backgroundColor: colors.canvas }]}>
        <Text style={[styles.loadingText, { color: colors.textSecondary }]}>Yükleniyor...</Text>
      </View>
    );
  }

  if (!employee) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: colors.canvas }]}>
        <MaterialIcons name="person-off" size={64} color={colors.border} />
        <Text style={[styles.emptyText, { color: colors.textSecondary }]}>Personel bulunamadı</Text>
      </View>
    );
  }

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
        <Text style={styles.headerTitle}>Personel Detayı</Text>
      </View>

      {/* Profile Card */}
      <View style={[styles.profileCardContainer, { paddingHorizontal: spacing.lg }]}>
        <Card shadow="lg">
          <View style={styles.avatarContainer}>
            <Avatar
              name={`${employee.FirstName} ${employee.LastName}`}
              size="xlarge"
            />
          </View>
          <Text style={[styles.employeeName, { color: colors.text }]}>
            {employee.FirstName} {employee.LastName}
          </Text>
          <Text style={[styles.employeePosition, { color: colors.textSecondary }]}>{employee.Position}</Text>
          <Chip
            label={employee.Status || 'Aktif'}
            color={employee.Status === 'Aktif' ? 'success' : 'error'}
          />
        </Card>
      </View>

      {/* Contact Information */}
      <View style={[styles.sectionContainer, { paddingHorizontal: spacing.lg }]}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>İletişim Bilgileri</Text>
        <Card shadow="sm">
          <TouchableOpacity onPress={handleEmail} activeOpacity={0.6} style={styles.contactRow}>
            <View style={[styles.contactIcon, { backgroundColor: `${colors.info}20`, borderRadius: borderRadius.round }]}>
              <MaterialIcons name="email" size={20} color={colors.info} />
            </View>
            <View style={styles.contactContent}>
              <Text style={[styles.contactLabel, { color: colors.textSecondary }]}>E-posta</Text>
              <Text style={[styles.contactValue, { color: colors.text }]}>{employee.Email}</Text>
            </View>
            <MaterialIcons name="chevron-right" size={24} color={colors.border} />
          </TouchableOpacity>

          <TouchableOpacity onPress={handleCall} activeOpacity={0.6} style={styles.contactRow}>
            <View style={[styles.contactIcon, { backgroundColor: `${colors.success}20`, borderRadius: borderRadius.round }]}>
              <MaterialIcons name="phone" size={20} color={colors.success} />
            </View>
            <View style={styles.contactContent}>
              <Text style={[styles.contactLabel, { color: colors.textSecondary }]}>Telefon</Text>
              <Text style={[styles.contactValue, { color: colors.text }]}>{employee.Phone}</Text>
            </View>
            <MaterialIcons name="chevron-right" size={24} color={colors.border} />
          </TouchableOpacity>
        </Card>
      </View>

      {/* Job Information */}
      <View style={[styles.sectionContainer, { paddingHorizontal: spacing.lg }]}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>İş Bilgileri</Text>
        <Card shadow="sm">
          <View style={styles.infoRow}>
            <View style={[styles.infoIcon, { backgroundColor: `${colors.primary}20`, borderRadius: borderRadius.round }]}>
              <MaterialIcons name="business" size={20} color={colors.primary} />
            </View>
            <View style={styles.infoContent}>
              <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>Departman</Text>
              <Text style={[styles.infoValue, { color: colors.text }]}>{employee.Department}</Text>
            </View>
          </View>

          <View style={styles.infoRow}>
            <View style={[styles.infoIcon, { backgroundColor: `${colors.warning}20`, borderRadius: borderRadius.round }]}>
              <MaterialIcons name="work" size={20} color={colors.warning} />
            </View>
            <View style={styles.infoContent}>
              <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>Pozisyon</Text>
              <Text style={[styles.infoValue, { color: colors.text }]}>{employee.Position}</Text>
            </View>
          </View>

          <View style={styles.infoRow}>
            <View style={[styles.infoIcon, { backgroundColor: `${colors.success}20`, borderRadius: borderRadius.round }]}>
              <MaterialIcons name="event" size={20} color={colors.success} />
            </View>
            <View style={styles.infoContent}>
              <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>İşe Giriş Tarihi</Text>
              <Text style={[styles.infoValue, { color: colors.text }]}>
                {formatDate(employee.HireDate)}
              </Text>
            </View>
          </View>

          <View style={styles.infoRow}>
            <View style={[styles.infoIcon, { backgroundColor: `${colors.error}20`, borderRadius: borderRadius.round }]}>
              <MaterialIcons name="payments" size={20} color={colors.error} />
            </View>
            <View style={styles.infoContent}>
              <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>Temel Maaş</Text>
              <Text style={[styles.infoValue, { color: colors.text }]}>
                {formatCurrency(employee.BaseSalary)}
              </Text>
            </View>
          </View>
        </Card>
      </View>

      {/* RFID Card */}
      {employee.RfidCardID && (
        <View style={[styles.sectionContainer, { paddingHorizontal: spacing.lg }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>RFID Kart</Text>
          <Card shadow="sm">
            <View style={styles.infoRow}>
              <View style={[styles.infoIcon, { backgroundColor: `${colors.info}20`, borderRadius: borderRadius.round }]}>
                <MaterialIcons name="nfc" size={20} color={colors.info} />
              </View>
              <View style={styles.infoContent}>
                <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>Kart ID</Text>
                <Text style={[styles.infoValue, { color: colors.text }]}>{employee.RfidCardID}</Text>
              </View>
            </View>
          </Card>
        </View>
      )}

      {/* Actions */}
      <View style={[styles.actionsContainer, { paddingHorizontal: spacing.lg }]}>
        <Button
          title="Düzenle"
          icon="edit"
          onPress={() => router.push(`/employees/${id}/edit`)}
          style={{ marginBottom: spacing.md }}
        />
        <Button
          title="Personel Sil"
          icon="delete"
          color={colors.error}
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

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {},
  emptyText: {
    marginTop: 16,
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 64,
  },
  backButton: {
    marginBottom: 16,
  },
  headerTitle: {
    color: 'white',
    fontSize: 20,
    fontWeight: 'bold',
  },
  profileCardContainer: {
    marginTop: -48,
  },
  avatarContainer: {
    marginBottom: 16,
  },
  employeeName: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  employeePosition: {
    marginTop: 4,
  },
  statusChip: {
    marginTop: 12,
  },
  sectionContainer: {
    marginTop: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  contactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
  },
  contactIcon: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  contactContent: {
    marginLeft: 12,
    flex: 1,
  },
  contactLabel: {
    fontSize: 14,
  },
  contactValue: {
    fontWeight: '600',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
  },
  infoIcon: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoContent: {
    marginLeft: 12,
    flex: 1,
  },
  infoLabel: {
    fontSize: 14,
  },
  infoValue: {
    fontWeight: '600',
  },
  actionsContainer: {
    marginTop: 24,
    marginBottom: 24,
  },
});
