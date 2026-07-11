import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { MaterialIcons } from '@expo/vector-icons';
import { Card, Button, Input } from '@/components/ui';
import { rfidCardsAPI } from '@/services/api';

export default function RfidCardsScreen() {
  const queryClient = useQueryClient();
  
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

  const handleAddCard = () => {
    if (!newCardId) {
      Alert.alert('Hata', 'Lütfen kart ID girin');
      return;
    }
    addMutation.mutate({ card_id: newCardId });
  };

  const handleUpdateCard = () => {
    if (!selectedCardId || !updateCardId) {
      Alert.alert('Hata', 'Lütfen kart bilgilerini doldurun');
      return;
    }
    updateMutation.mutate({ cardId: selectedCardId, newCardId: updateCardId });
  };

  const handleDeleteCard = (cardId: string) => {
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
  };

  return (
    <ScrollView className="flex-1 bg-gray-50">
      <View className="bg-primary-500 p-6 pb-8">
        <View className="flex-row justify-between items-start">
          <View>
            <Text className="text-white text-xl font-bold">RFID Kartları</Text>
            <Text className="text-white/80 mt-1">Kart yönetimi ve atama işlemleri</Text>
          </View>
          <TouchableOpacity
            onPress={() => setShowAddForm(!showAddForm)}
            className="bg-white/20 p-2 rounded-lg"
          >
            <MaterialIcons name="add" size={24} color="white" />
          </TouchableOpacity>
        </View>
      </View>

      {showAddForm && (
        <View className="px-4 -mt-4">
          <Card className="p-4">
            <Text className="font-bold text-gray-900 mb-3">Yeni Kart Ekle</Text>
            <Input
              label="Kart ID"
              value={newCardId}
              onChangeText={setNewCardId}
              icon="nfc"
              className="mb-3"
            />
            <View className="flex-row gap-3">
              <Button
                title="İptal"
                onPress={() => setShowAddForm(false)}
                variant="outlined"
                className="flex-1"
              />
              <Button
                title="Ekle"
                onPress={handleAddCard}
                loading={addMutation.isPending}
                className="flex-1"
              />
            </View>
          </Card>
        </View>
      )}

      {showUpdateForm && (
        <View className="px-4 mt-6">
          <Card className="p-4">
            <Text className="font-bold text-gray-900 mb-3">Kart Güncelle</Text>
            <Input
              label="Mevcut Kart ID"
              value={selectedCardId}
              onChangeText={setSelectedCardId}
              icon="nfc"
              className="mb-3"
            />
            <Input
              label="Yeni Kart ID"
              value={updateCardId}
              onChangeText={setUpdateCardId}
              icon="nfc"
              className="mb-3"
            />
            <View className="flex-row gap-3">
              <Button
                title="İptal"
                onPress={() => setShowUpdateForm(false)}
                variant="outlined"
                className="flex-1"
              />
              <Button
                title="Güncelle"
                onPress={handleUpdateCard}
                loading={updateMutation.isPending}
                className="flex-1"
              />
            </View>
          </Card>
        </View>
      )}

      <View className="px-4 mt-6 mb-6">
        <Text className="text-lg font-bold text-gray-900 mb-3">
          Kart Listesi ({rfidCards?.length || 0})
        </Text>

        {isLoading ? (
          <View className="py-8 items-center">
            <Text className="text-gray-600">Yükleniyor...</Text>
          </View>
        ) : rfidCards?.length > 0 ? (
          rfidCards.map((card: any, index: number) => (
            <Card key={card.CardID || index} className="p-4 mb-3">
              <View className="flex-row items-center justify-between">
                <View className="flex-row items-center flex-1">
                  <View className="w-10 h-10 bg-indigo-100 rounded-full items-center justify-center">
                    <MaterialIcons name="nfc" size={20} color="#3f51b5" />
                  </View>
                  <View className="ml-3">
                    <Text className="font-semibold text-gray-900">{card.CardID}</Text>
                    {card.AssignedTo && (
                      <Text className="text-sm text-gray-600">
                        Atandı: {card.AssignedTo}
                      </Text>
                    )}
                  </View>
                </View>
                <View className="flex-row gap-2">
                  <TouchableOpacity onPress={() => {
                    setSelectedCardId(card.CardID);
                    setShowUpdateForm(true);
                  }}>
                    <MaterialIcons name="edit" size={20} color="#2196f3" />
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => handleDeleteCard(card.CardID)}>
                    <MaterialIcons name="delete" size={20} color="#f44336" />
                  </TouchableOpacity>
                </View>
              </View>
            </Card>
          ))
        ) : (
          <View className="py-12 items-center">
            <MaterialIcons name="nfc" size={64} color="#d1d5db" />
            <Text className="text-gray-500 mt-4 text-lg">RFID kartı bulunamadı</Text>
            <Text className="text-gray-400 mt-2">Yeni kart eklemek için + butonuna tıklayın</Text>
          </View>
        )}
      </View>
    </ScrollView>
  );
}
