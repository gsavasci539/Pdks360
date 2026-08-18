import React, { useState, useCallback } from 'react';
import { View, Text, ScrollView, FlatList, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { MaterialIcons } from '@expo/vector-icons';
import { Card, Button, Input } from '@/components/ui';
import { rfidCardsAPI } from '@/services/api';
import { useTheme } from '@/components/ui/ThemeProvider';

export default function RfidCardsScreen() {
  const queryClient = useQueryClient();
  const { colors, spacing, borderRadius } = useTheme();
  
  const [newCardId, setNewCardId] = useState('');
  const [selectedCardId, setSelectedCardId] = useState('');
  const [updateCardId, setUpdateCardId] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [showUpdateForm, setShowUpdateForm] = useState(false);

  const { data: rfidCards, isLoading } = useQuery({
    queryKey: ['rfid-cards'],
    queryFn: rfidCardsAPI.getAll,
  });

  const addMutation = useMutation({
    mutationFn: rfidCardsAPI.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['rfid-cards'] });
      setShowAddForm(false);
      setNewCardId('');
      Alert.alert('Başarılı', 'RFID kartı eklendi');
    },
    onError: (error: any) => {
      Alert.alert('Hata', error.message || 'RFID kartı eklenemedi');
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ cardId, newCardId }: { cardId: string; newCardId: string }) =>
      rfidCardsAPI.update(cardId, { new_card_id: newCardId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['rfid-cards'] });
      setShowUpdateForm(false);
      setSelectedCardId('');
      setUpdateCardId('');
      Alert.alert('Başarılı', 'RFID kartı güncellendi');
    },
    onError: (error: any) => {
      Alert.alert('Hata', error.message || 'RFID kartı güncellenemedi');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: rfidCardsAPI.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['rfid-cards'] });
      Alert.alert('Başarılı', 'RFID kartı silindi');
    },
    onError: (error: any) => {
      Alert.alert('Hata', error.message || 'RFID kartı silinemedi');
    },
  });

  const handleAddCard = useCallback(() => {
    if (!newCardId) {
      Alert.alert('Hata', 'Lütfen kart ID girin');
      return;
    }
    addMutation.mutate({ card_id: newCardId });
  }, [newCardId, addMutation]);

  const handleUpdateCard = useCallback(() => {
    if (!selectedCardId || !updateCardId) {
      Alert.alert('Hata', 'Lütfen kart bilgilerini doldurun');
      return;
    }
    updateMutation.mutate({ cardId: selectedCardId, newCardId: updateCardId });
  }, [selectedCardId, updateCardId, updateMutation]);

  const handleDeleteCard = useCallback((cardId: string) => {
    Alert.alert(
      'Kart Sil',
      'Bu RFID kartını silmek istediğinize emin misiniz?',
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: 'Sil',
          style: 'destructive',
          onPress: () => deleteMutation.mutate(cardId),
        },
      ]
    );
  }, [deleteMutation]);

  const handleEditCard = useCallback((card: any) => {
    setSelectedCardId(card.CardID);
    setShowUpdateForm(true);
  }, []);

  const renderCardItem = useCallback(({ item }: { item: any }) => (
    <Card key={item.CardID || item.card_id || item.id} shadow="sm">
      <View style={styles.cardRow}>
        <View style={styles.cardInfo}>
          <View style={[styles.cardIcon, { backgroundColor: `${colors.primary}20`, borderRadius: borderRadius.round }]}>
            <MaterialIcons name="nfc" size={20} color={colors.primary} />
          </View>
          <View style={styles.cardDetails}>
            <Text style={[styles.cardId, { color: colors.text }]}>{item.CardID || item.card_id || item.card_number || '-'}</Text>
            {(item.AssignedTo || item.assigned_to || item.assigned_to_name) && (
              <Text style={[styles.assignedTo, { color: colors.textSecondary }]}>
                Atandı: {item.AssignedTo || item.assigned_to || item.assigned_to_name || '-'}
              </Text>
            )}
          </View>
        </View>
        <View style={styles.cardActions}>
          <TouchableOpacity onPress={() => handleEditCard(item)} activeOpacity={0.6}>
            <MaterialIcons name="edit" size={20} color={colors.info} />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => handleDeleteCard(item.CardID || item.card_id || item.id)} activeOpacity={0.6}>
            <MaterialIcons name="delete" size={20} color={colors.error} />
          </TouchableOpacity>
        </View>
      </View>
    </Card>
  ), [colors, borderRadius, handleEditCard, handleDeleteCard]);

  return (
    <ScrollView 
      style={[styles.container, { backgroundColor: colors.canvas }]}
      contentContainerStyle={{ paddingBottom: spacing.xxl }}
    >
      <View style={[styles.header, { backgroundColor: colors.primary }]}>
        <View style={styles.headerContent}>
          <View>
            <Text style={styles.headerTitle}>RFID Kartları</Text>
            <Text style={styles.headerSubtitle}>Kart yönetimi ve atama işlemleri</Text>
          </View>
          <TouchableOpacity
            onPress={() => setShowAddForm(!showAddForm)}
            activeOpacity={0.6}
            style={[styles.addButton, { borderRadius: borderRadius.lg }]}
          >
            <MaterialIcons name="add" size={24} color="white" />
          </TouchableOpacity>
        </View>
      </View>

      {showAddForm && (
        <View style={styles.formContainer}>
          <Card shadow="lg">
            <Text style={[styles.cardTitle, { color: colors.text }]}>Yeni Kart Ekle</Text>
            <Input
              label="Kart ID"
              value={newCardId}
              onChangeText={setNewCardId}
              icon="nfc"
              style={{ marginBottom: spacing.md }}
            />
            <View style={[styles.buttonRow, { marginTop: spacing.xxl }]}>
              <Button
                title="İptal"
                onPress={() => setShowAddForm(false)}
                variant="outlined"
                style={styles.button}
              />
              <Button
                title="Ekle"
                onPress={handleAddCard}
                loading={addMutation.isPending}
                style={styles.button}
              />
            </View>
          </Card>
        </View>
      )}

      {showUpdateForm && (
        <View style={styles.formContainer}>
          <Card shadow="lg">
            <Text style={[styles.cardTitle, { color: colors.text }]}>Kart Güncelle</Text>
            <Input
              label="Mevcut Kart ID"
              value={selectedCardId}
              onChangeText={setSelectedCardId}
              icon="nfc"
              style={{ marginBottom: spacing.md }}
            />
            <Input
              label="Yeni Kart ID"
              value={updateCardId}
              onChangeText={setUpdateCardId}
              icon="nfc"
              style={{ marginBottom: spacing.md }}
            />
            <View style={[styles.buttonRow, { marginTop: spacing.xxl }]}>
              <Button
                title="İptal"
                onPress={() => setShowUpdateForm(false)}
                variant="outlined"
                style={styles.button}
              />
              <Button
                title="Güncelle"
                onPress={handleUpdateCard}
                loading={updateMutation.isPending}
                style={styles.button}
              />
            </View>
          </Card>
        </View>
      )}

      <View style={[styles.listContainer, { paddingHorizontal: spacing.lg }]}>
        <Text style={[styles.listTitle, { color: colors.text }]}>
          Kart Listesi ({rfidCards?.length || 0})
        </Text>

        {isLoading ? (
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>Yükleniyor...</Text>
          </View>
        ) : rfidCards?.length > 0 ? (
          <FlatList
            data={rfidCards}
            renderItem={renderCardItem}
            keyExtractor={(item) => String(item.CardID)}
            contentContainerStyle={{ paddingBottom: spacing.lg }}
          />
        ) : (
          <View style={styles.emptyContainer}>
            <MaterialIcons name="nfc" size={64} color={colors.border} />
            <Text style={[styles.emptyTitle, { color: colors.textSecondary }]}>RFID kartı bulunamadı</Text>
            <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>Yeni kart eklemek için + butonuna tıklayın</Text>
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
  cardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  cardIcon: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardDetails: {
    marginLeft: 12,
  },
  cardId: {
    fontWeight: '600',
  },
  assignedTo: {
    fontSize: 14,
  },
  cardActions: {
    flexDirection: 'row',
    gap: 8,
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
