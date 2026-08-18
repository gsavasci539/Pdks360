import React, { useState, useMemo, useCallback } from 'react';
import { View, Text, ScrollView, FlatList, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { MaterialIcons } from '@expo/vector-icons';
import { Card, Button, Input } from '@/components/ui';
import { visitorsAPI, rfidCardsAPI } from '@/services/api';
import { useTheme } from '@/components/ui/ThemeProvider';

export default function VisitorsScreen() {
  const queryClient = useQueryClient();
  const { colors, spacing, borderRadius } = useTheme();
  
  const [newVisitor, setNewVisitor] = useState({
    visitor_name: '',
    company: '',
    visit_reason: '',
    rfid_card_id: '',
  });
  const [editMode, setEditMode] = useState(false);
  const [editVisitor, setEditVisitor] = useState<any>(null);

  const { data: visitors, isLoading } = useQuery({
    queryKey: ['visitors'],
    queryFn: visitorsAPI.getAll,
  });

  const { data: rfidCards } = useQuery({
    queryKey: ['rfid-cards'],
    queryFn: rfidCardsAPI.getAll,
  });

  const addMutation = useMutation({
    mutationFn: visitorsAPI.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['visitors'] });
      setNewVisitor({ visitor_name: '', company: '', visit_reason: '', rfid_card_id: '' });
      Alert.alert('Başarılı', 'Ziyaretçi eklendi');
    },
    onError: (error: any) => {
      Alert.alert('Hata', error.response?.data?.error || 'Ziyaretçi eklenemedi');
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => visitorsAPI.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['visitors'] });
      setEditMode(false);
      setEditVisitor(null);
      setNewVisitor({ visitor_name: '', company: '', visit_reason: '', rfid_card_id: '' });
      Alert.alert('Başarılı', 'Ziyaretçi güncellendi');
    },
    onError: (error: any) => {
      Alert.alert('Hata', 'Ziyaretçi güncellenemedi');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: visitorsAPI.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['visitors'] });
      Alert.alert('Başarılı', 'Ziyaretçi silindi');
    },
    onError: (error: any) => {
      Alert.alert('Hata', 'Ziyaretçi silinemedi');
    },
  });

  const handleAddVisitor = useCallback(() => {
    if (!newVisitor.visitor_name || !newVisitor.rfid_card_id) {
      Alert.alert('Hata', 'Lütfen zorunlu alanları doldurun');
      return;
    }
    addMutation.mutate(newVisitor);
  }, [newVisitor, addMutation]);

  const handleEditClick = useCallback((visitor: any) => {
    setEditMode(true);
    setEditVisitor(visitor);
    setNewVisitor({
      visitor_name: visitor.VisitorName || visitor.visitor_name || visitor.name || '',
      company: visitor.Company || visitor.company || '',
      visit_reason: visitor.VisitReason || visitor.visit_reason || visitor.reason || '',
      rfid_card_id: visitor.RfidCardID || visitor.rfid_card_id || visitor.rfid_card || '',
    });
  }, []);

  const handleUpdateVisitor = useCallback(() => {
    if (!editVisitor) return;
    updateMutation.mutate({ id: editVisitor.ID, data: newVisitor });
  }, [editVisitor, newVisitor, updateMutation]);

  const handleDeleteClick = useCallback((visitorId: string) => {
    Alert.alert(
      'Ziyaretçi Sil',
      'Bu ziyaretçiyi silmek istediğinize emin misiniz?',
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: 'Sil',
          style: 'destructive',
          onPress: () => deleteMutation.mutate(visitorId),
        },
      ]
    );
  }, [deleteMutation]);

  const handleCancel = useCallback(() => {
    setEditMode(false);
    setEditVisitor(null);
    setNewVisitor({ visitor_name: '', company: '', visit_reason: '', rfid_card_id: '' });
  }, []);

  const renderVisitorItem = useCallback(({ item }: { item: any }) => (
    <Card key={item.ID} shadow="sm">
      <View style={styles.visitorRow}>
        <View style={styles.visitorInfo}>
          <View style={[styles.avatar, { backgroundColor: `${colors.info}20`, borderRadius: borderRadius.round }]}>
            <MaterialIcons name="person" size={20} color={colors.info} />
          </View>
          <View style={styles.visitorDetails}>
            <Text style={[styles.visitorName, { color: colors.text }]}>{item.VisitorName}</Text>
            <Text style={[styles.visitorCompany, { color: colors.textSecondary }]}>{item.Company}</Text>
            {item.RfidCardID && (
              <Text style={[styles.visitorRfid, { color: colors.textSecondary }]}>RFID: {item.RfidCardID}</Text>
            )}
          </View>
        </View>
        <View style={styles.actionButtons}>
          <TouchableOpacity onPress={() => handleEditClick(item)} activeOpacity={0.6}>
            <MaterialIcons name="edit" size={20} color={colors.info} />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => handleDeleteClick(item.ID)} activeOpacity={0.6}>
            <MaterialIcons name="delete" size={20} color={colors.error} />
          </TouchableOpacity>
        </View>
      </View>
    </Card>
  ), [colors, borderRadius, handleEditClick, handleDeleteClick]);

  return (
    <ScrollView 
      style={[styles.container, { backgroundColor: colors.canvas }]}
      contentContainerStyle={{ paddingBottom: spacing.xxl }}
    >
      <View style={[styles.header, { backgroundColor: colors.primary }]}>
        <Text style={styles.headerTitle}>Ziyaretçiler</Text>
        <Text style={styles.headerSubtitle}>Ziyaretçi kayıt ve takip</Text>
      </View>

      <View style={[styles.formContainer, { paddingHorizontal: spacing.lg }]}>
        <Card shadow="lg">
          <Text style={[styles.cardTitle, { color: colors.text }]}>
            {editMode ? 'Ziyaretçi Güncelle' : 'Yeni Ziyaretçi'}
          </Text>

          <Input
            label="Ziyaretçi Adı"
            value={newVisitor.visitor_name}
            onChangeText={(text) => setNewVisitor({ ...newVisitor, visitor_name: text })}
            icon="person"
            style={{ marginBottom: spacing.md }}
          />

          <Input
            label="Şirket"
            value={newVisitor.company}
            onChangeText={(text) => setNewVisitor({ ...newVisitor, company: text })}
            icon="business"
            style={{ marginBottom: spacing.md }}
          />

          <Input
            label="Ziyaret Nedeni"
            value={newVisitor.visit_reason}
            onChangeText={(text) => setNewVisitor({ ...newVisitor, visit_reason: text })}
            icon="description"
            style={{ marginBottom: spacing.md }}
          />

          <View style={[styles.rfidSection, { marginBottom: spacing.md }]}>
            <Text style={[styles.rfidLabel, { color: colors.textSecondary }]}>RFID Kart ID</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={styles.rfidRow}>
                <TouchableOpacity
                  onPress={() => setNewVisitor({ ...newVisitor, rfid_card_id: '' })}
                  activeOpacity={0.6}
                  style={[
                    styles.rfidChip,
                    !newVisitor.rfid_card_id 
                      ? { backgroundColor: colors.primary } 
                      : { backgroundColor: colors.border },
                    { borderRadius: borderRadius.lg, paddingHorizontal: spacing.md, paddingVertical: spacing.sm }
                  ]}
                >
                  <Text
                    style={[
                      styles.rfidChipText,
                      !newVisitor.rfid_card_id 
                        ? { color: '#fff' } 
                        : { color: colors.text }
                    ]}
                  >
                    Seçiniz
                  </Text>
                </TouchableOpacity>
                {rfidCards?.map((card: any) => (
                  <TouchableOpacity
                    key={card.CardID}
                    onPress={() => setNewVisitor({ ...newVisitor, rfid_card_id: card.CardID })}
                    activeOpacity={0.6}
                    style={[
                      styles.rfidChip,
                      newVisitor.rfid_card_id === card.CardID 
                        ? { backgroundColor: colors.primary } 
                        : { backgroundColor: colors.border },
                      { borderRadius: borderRadius.lg, paddingHorizontal: spacing.md, paddingVertical: spacing.sm }
                    ]}
                  >
                    <Text
                      style={[
                        styles.rfidChipText,
                        newVisitor.rfid_card_id === card.CardID 
                          ? { color: '#fff' } 
                          : { color: colors.text }
                      ]}
                    >
                      {card.CardID}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
          </View>

          <View style={[styles.buttonRow, { marginTop: spacing.xxl }]}>
            <Button
              title={editMode ? 'Güncelle' : 'Ekle'}
              onPress={editMode ? handleUpdateVisitor : handleAddVisitor}
              loading={addMutation.isPending || updateMutation.isPending}
              style={styles.button}
            />
            {editMode && (
              <Button
                title="İptal"
                onPress={handleCancel}
                variant="outlined"
                style={styles.button}
              />
            )}
          </View>
        </Card>
      </View>

      <View style={[styles.listContainer, { paddingHorizontal: spacing.lg }]}>
        <Text style={[styles.listTitle, { color: colors.text }]}>
          Ziyaretçi Listesi ({visitors?.length || 0})
        </Text>

        {isLoading ? (
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>Yükleniyor...</Text>
          </View>
        ) : visitors?.length > 0 ? (
          <FlatList
            data={visitors}
            renderItem={renderVisitorItem}
            keyExtractor={(item) => String(item.ID)}
            contentContainerStyle={{ paddingBottom: spacing.lg }}
          />
        ) : (
          <View style={styles.emptyContainer}>
            <MaterialIcons name="people-outline" size={64} color={colors.border} />
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>Ziyaretçi bulunamadı</Text>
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
  rfidSection: {},
  rfidLabel: {
    fontSize: 14,
    marginBottom: 4,
  },
  rfidRow: {
    flexDirection: 'row',
    gap: 8,
  },
  rfidChip: {},
  rfidChipText: {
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
  visitorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  visitorInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  avatar: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  visitorDetails: {
    marginLeft: 12,
  },
  visitorName: {
    fontWeight: '600',
  },
  visitorCompany: {
    fontSize: 14,
  },
  visitorRfid: {
    fontSize: 12,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 8,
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
