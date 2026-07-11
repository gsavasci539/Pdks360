import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { MaterialIcons } from '@expo/vector-icons';
import { Card, Button, Input } from '@/components/ui';
import axios from 'axios';

export default function VisitorsScreen() {
  const queryClient = useQueryClient();
  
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
    queryFn: () => axios.get('http://89.252.184.134:5001/visitors').then(res => res.data),
  });

  const { data: rfidCards } = useQuery({
    queryKey: ['rfid-cards'],
    queryFn: () => axios.get('http://89.252.184.134:5001/rfidcards').then(res => res.data),
  });

  const addMutation = useMutation({
    mutationFn: (data: any) => axios.post('http://89.252.184.134:5001/visitors', data),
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
    mutationFn: ({ id, data }: { id: string; data: any }) =>
      axios.put(`http://89.252.184.134:5001/visitors/${id}`, data),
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
    mutationFn: (id: string) => axios.delete(`http://89.252.184.134:5001/visitors/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['visitors'] });
      Alert.alert('Başarılı', 'Ziyaretçi silindi');
    },
    onError: (error: any) => {
      Alert.alert('Hata', 'Ziyaretçi silinemedi');
    },
  });

  const handleAddVisitor = () => {
    if (!newVisitor.visitor_name || !newVisitor.rfid_card_id) {
      Alert.alert('Hata', 'Lütfen zorunlu alanları doldurun');
      return;
    }
    addMutation.mutate(newVisitor);
  };

  const handleEditClick = (visitor: any) => {
    setEditMode(true);
    setEditVisitor(visitor);
    setNewVisitor({
      visitor_name: visitor.VisitorName,
      company: visitor.Company,
      visit_reason: visitor.VisitReason,
      rfid_card_id: visitor.RfidCardID || '',
    });
  };

  const handleUpdateVisitor = () => {
    if (!editVisitor) return;
    updateMutation.mutate({ id: editVisitor.ID, data: newVisitor });
  };

  const handleDeleteClick = (visitorId: string) => {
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
  };

  const handleCancel = () => {
    setEditMode(false);
    setEditVisitor(null);
    setNewVisitor({ visitor_name: '', company: '', visit_reason: '', rfid_card_id: '' });
  };

  return (
    <ScrollView className="flex-1 bg-gray-50">
      <View className="bg-primary-500 p-6 pb-8">
        <Text className="text-white text-xl font-bold">Ziyaretçiler</Text>
        <Text className="text-white/80 mt-1">Ziyaretçi kayıt ve takip</Text>
      </View>

      <View className="px-4 -mt-4">
        <Card className="p-4">
          <Text className="font-bold text-gray-900 mb-3">
            {editMode ? 'Ziyaretçi Güncelle' : 'Yeni Ziyaretçi'}
          </Text>
          
          <Input
            label="Ziyaretçi Adı"
            value={newVisitor.visitor_name}
            onChangeText={(text) => setNewVisitor({ ...newVisitor, visitor_name: text })}
            icon="person"
            className="mb-3"
          />

          <Input
            label="Şirket"
            value={newVisitor.company}
            onChangeText={(text) => setNewVisitor({ ...newVisitor, company: text })}
            icon="business"
            className="mb-3"
          />

          <Input
            label="Ziyaret Nedeni"
            value={newVisitor.visit_reason}
            onChangeText={(text) => setNewVisitor({ ...newVisitor, visit_reason: text })}
            icon="description"
            className="mb-3"
          />

          <View className="mb-3">
            <Text className="text-sm text-gray-600 mb-1">RFID Kart ID</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View className="flex-row gap-2">
                <TouchableOpacity
                  onPress={() => setNewVisitor({ ...newVisitor, rfid_card_id: '' })}
                  className={`px-4 py-2 rounded-lg ${
                    !newVisitor.rfid_card_id ? 'bg-primary-500' : 'bg-gray-200'
                  }`}
                >
                  <Text className={`font-semibold ${
                    !newVisitor.rfid_card_id ? 'text-white' : 'text-gray-700'
                  }`}>
                    Seçiniz
                  </Text>
                </TouchableOpacity>
                {rfidCards?.map((card: any) => (
                  <TouchableOpacity
                    key={card.CardID}
                    onPress={() => setNewVisitor({ ...newVisitor, rfid_card_id: card.CardID })}
                    className={`px-4 py-2 rounded-lg ${
                      newVisitor.rfid_card_id === card.CardID ? 'bg-primary-500' : 'bg-gray-200'
                    }`}
                  >
                    <Text
                      className={`font-semibold ${
                        newVisitor.rfid_card_id === card.CardID ? 'text-white' : 'text-gray-700'
                      }`}
                    >
                      {card.CardID}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
          </View>

          <View className="flex-row gap-3">
            <Button
              title={editMode ? 'Güncelle' : 'Ekle'}
              onPress={editMode ? handleUpdateVisitor : handleAddVisitor}
              loading={addMutation.isPending || updateMutation.isPending}
              className="flex-1"
            />
            {editMode && (
              <Button
                title="İptal"
                onPress={handleCancel}
                variant="outlined"
                className="flex-1"
              />
            )}
          </View>
        </Card>
      </View>

      <View className="px-4 mt-6 mb-6">
        <Text className="text-lg font-bold text-gray-900 mb-3">
          Ziyaretçi Listesi ({visitors?.length || 0})
        </Text>

        {isLoading ? (
          <View className="py-8 items-center">
            <Text className="text-gray-600">Yükleniyor...</Text>
          </View>
        ) : visitors?.length > 0 ? (
          visitors.map((visitor: any, index: number) => (
            <Card key={visitor.ID || index} className="p-4 mb-3">
              <View className="flex-row items-center justify-between">
                <View className="flex-row items-center flex-1">
                  <View className="w-10 h-10 bg-blue-100 rounded-full items-center justify-center">
                    <MaterialIcons name="person" size={20} color="#2196f3" />
                  </View>
                  <View className="ml-3">
                    <Text className="font-semibold text-gray-900">{visitor.VisitorName}</Text>
                    <Text className="text-sm text-gray-600">{visitor.Company}</Text>
                    {visitor.RfidCardID && (
                      <Text className="text-xs text-gray-500">RFID: {visitor.RfidCardID}</Text>
                    )}
                  </View>
                </View>
                <View className="flex-row gap-2">
                  <TouchableOpacity onPress={() => handleEditClick(visitor)}>
                    <MaterialIcons name="edit" size={20} color="#2196f3" />
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => handleDeleteClick(visitor.ID)}>
                    <MaterialIcons name="delete" size={20} color="#f44336" />
                  </TouchableOpacity>
                </View>
              </View>
            </Card>
          ))
        ) : (
          <View className="py-12 items-center">
            <MaterialIcons name="people-outline" size={64} color="#d1d5db" />
            <Text className="text-gray-500 mt-4 text-lg">Ziyaretçi bulunamadı</Text>
          </View>
        )}
      </View>
    </ScrollView>
  );
}
