import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Card, Button, Chip } from '@/components/ui';
import { useAuth } from '@/store/authStore';
import { formatCurrency } from '@/utils/helpers';
import axios from 'axios';

const pricingTable = [
  {
    paket: 'Standart',
    aylik: '499 TL',
    yillik: '4.990 TL',
    calisanLimiti: 25,
    lokasyonLimiti: 1,
    rfidKartLimiti: 25,
    destek: 'E-posta',
    donanimFiyati: '2.500 TL',
    highlight: false,
  },
  {
    paket: 'Plus',
    aylik: '799 TL',
    yillik: '7.990 TL',
    calisanLimiti: 50,
    lokasyonLimiti: 3,
    rfidKartLimiti: 50,
    destek: 'Telefon/E-posta',
    donanimFiyati: '2.350 TL',
    highlight: true,
  },
  {
    paket: 'Kurumsal',
    aylik: '1.499 TL',
    yillik: '14.990 TL',
    calisanLimiti: 150,
    lokasyonLimiti: 10,
    rfidKartLimiti: 150,
    destek: '7/24 Destek',
    donanimFiyati: '2.200 TL',
    highlight: false,
  },
  {
    paket: 'Özel',
    aylik: 'Teklif',
    yillik: 'Teklif',
    calisanLimiti: 'Sınırsız',
    lokasyonLimiti: 'Sınırsız',
    rfidKartLimiti: 'Sınırsız',
    destek: '7/24 VIP',
    donanimFiyati: 'Teklif',
    highlight: false,
  },
];

export default function PaymentScreen() {
  const { user } = useAuth();
  const [selectedPackage, setSelectedPackage] = useState('Standart');
  const [billingPeriod, setBillingPeriod] = useState<'monthly' | 'yearly'>('monthly');
  const [showPaymentForm, setShowPaymentForm] = useState(false);

  const handlePackageSelect = (paket: string) => {
    setSelectedPackage(paket);
  };

  const handlePayment = () => {
    Alert.alert(
      'Ödeme',
      `${selectedPackage} paketi için ödeme işlemi başlatılacak`,
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: 'Devam Et',
          onPress: () => {
            // Payment processing logic here
            Alert.alert('Başarılı', 'Ödeme işlemi başlatıldı');
          },
        },
      ]
    );
  };

  const pkg = pricingTable.find(p => p.paket === selectedPackage);

  return (
    <ScrollView className="flex-1 bg-gray-50">
      <View className="bg-primary-500 p-6 pb-8">
        <Text className="text-white text-xl font-bold">Ödeme ve Paketler</Text>
        <Text className="text-white/80 mt-1">Paket seçimi ve ödeme işlemleri</Text>
      </View>

      <View className="px-4 -mt-4">
        <View className="flex-row gap-2 mb-4">
          <TouchableOpacity
            onPress={() => setBillingPeriod('monthly')}
            className={`flex-1 py-2 px-4 rounded-lg ${
              billingPeriod === 'monthly' ? 'bg-primary-500' : 'bg-gray-200'
            }`}
          >
            <Text
              className={`text-center font-semibold ${
                billingPeriod === 'monthly' ? 'text-white' : 'text-gray-700'
              }`}
            >
              Aylık
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setBillingPeriod('yearly')}
            className={`flex-1 py-2 px-4 rounded-lg ${
              billingPeriod === 'yearly' ? 'bg-primary-500' : 'bg-gray-200'
            }`}
          >
            <Text
              className={`text-center font-semibold ${
                billingPeriod === 'yearly' ? 'text-white' : 'text-gray-700'
              }`}
            >
              Yıllık
            </Text>
          </TouchableOpacity>
        </View>

        {pricingTable.map((pkg) => (
          <TouchableOpacity
            key={pkg.paket}
            onPress={() => handlePackageSelect(pkg.paket)}
            className={`mb-3 ${pkg.highlight ? 'transform scale-105' : ''}`}
          >
            <Card
              className={`p-4 ${
                pkg.highlight ? 'border-2 border-green-500' : 'border border-gray-200'
              }`}
            >
              <View className="flex-row justify-between items-start mb-3">
                <View>
                  <Text className="text-xl font-bold text-gray-900">{pkg.paket}</Text>
                  <Chip
                    label={pkg.support}
                    color={pkg.highlight ? 'success' : 'info'}
                    size="small"
                    className="mt-1"
                  />
                </View>
                {pkg.highlight && (
                  <MaterialIcons name="workspace-premium" size={24} color="#4caf50" />
                )}
              </View>

              <View className="mb-3">
                <Text className="text-2xl font-bold text-primary-600">
                  {billingPeriod === 'monthly' ? pkg.aylik : pkg.yillik}
                </Text>
                <Text className="text-sm text-gray-600">
                  {billingPeriod === 'monthly' ? 'aylık' : 'yıllık'}
                </Text>
              </View>

              <View className="space-y-2">
                <View className="flex-row items-center">
                  <MaterialIcons name="people" size={16} color="#6b7280" />
                  <Text className="ml-2 text-gray-600">Çalışan Limiti: {pkg.calisanLimiti}</Text>
                </View>
                <View className="flex-row items-center">
                  <MaterialIcons name="location-on" size={16} color="#6b7280" />
                  <Text className="ml-2 text-gray-600">Lokasyon Limiti: {pkg.lokasyonLimiti}</Text>
                </View>
                <View className="flex-row items-center">
                  <MaterialIcons name="nfc" size={16} color="#6b7280" />
                  <Text className="ml-2 text-gray-600">RFID Kart Limiti: {pkg.rfidKartLimiti}</Text>
                </View>
                <View className="flex-row items-center">
                  <MaterialIcons name="build" size={16} color="#6b7280" />
                  <Text className="ml-2 text-gray-600">Donanım: {pkg.donanimFiyati}</Text>
                </View>
              </View>

              <Button
                title="Seç"
                onPress={() => handlePackageSelect(pkg.paket)}
                variant={selectedPackage === pkg.paket ? 'contained' : 'outlined'}
                className="mt-4"
              />
            </Card>
          </TouchableOpacity>
        ))}
      </View>

      <View className="px-4 mt-6 mb-6">
        <Card className="p-4">
          <Text className="font-bold text-gray-900 mb-3">Seçilen Paket</Text>
          <View className="bg-gray-50 p-4 rounded-lg">
            <Text className="text-xl font-bold text-gray-900">{pkg?.paket}</Text>
            <Text className="text-2xl font-bold text-primary-600 mt-2">
              {billingPeriod === 'monthly' ? pkg?.aylik : pkg?.yillik}
            </Text>
            <Button
              title="Ödeme Yap"
              onPress={handlePayment}
              icon="payment"
              className="mt-4"
            />
          </View>
        </Card>
      </View>
    </ScrollView>
  );
}
