import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Card, Button, Chip } from '@/components/ui';
import { useAuth } from '@/store/authStore';
import { formatCurrency } from '@/utils/helpers';
import { useTheme } from '@/components/ui/ThemeProvider';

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
  const { colors, spacing, borderRadius } = useTheme();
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
    <ScrollView 
      style={[styles.container, { backgroundColor: colors.canvas }]}
      contentContainerStyle={{ paddingBottom: spacing.xxl }}
    >
      <View style={[styles.header, { backgroundColor: colors.primary }]}>
        <Text style={styles.headerTitle}>Ödeme ve Paketler</Text>
        <Text style={styles.headerSubtitle}>Paket seçimi ve ödeme işlemleri</Text>
      </View>

      <View style={[styles.pricingContainer, { paddingHorizontal: spacing.lg }]}>
        <View style={[styles.billingRow, { marginBottom: spacing.md }]}>
          <TouchableOpacity
            onPress={() => setBillingPeriod('monthly')}
            activeOpacity={0.6}
            style={[
              styles.billingButton,
              billingPeriod === 'monthly' 
                ? { backgroundColor: colors.primary } 
                : { backgroundColor: colors.border },
              { borderRadius: borderRadius.round, paddingHorizontal: spacing.md, paddingVertical: spacing.sm }
            ]}
          >
            <Text
              style={[
                styles.billingButtonText,
                billingPeriod === 'monthly' 
                  ? { color: '#fff' } 
                  : { color: colors.text }
              ]}
            >
              Aylık
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setBillingPeriod('yearly')}
            activeOpacity={0.6}
            style={[
              styles.billingButton,
              billingPeriod === 'yearly' 
                ? { backgroundColor: colors.primary } 
                : { backgroundColor: colors.border },
              { borderRadius: borderRadius.round, paddingHorizontal: spacing.md, paddingVertical: spacing.sm }
            ]}
          >
            <Text
              style={[
                styles.billingButtonText,
                billingPeriod === 'yearly' 
                  ? { color: '#fff' } 
                  : { color: colors.text }
              ]}
            >
              Yıllık
            </Text>
          </TouchableOpacity>
        </View>

        {pricingTable.map((pkg) => (
          <TouchableOpacity
            key={pkg.paket}
            onPress={() => handlePackageSelect(pkg.paket)}
            activeOpacity={0.6}
            style={styles.packageCard}
          >
            <Card
              style={styles.card}
              shadow={pkg.highlight ? "lg" : "sm"}
            >
              <View style={styles.cardHeader}>
                <View>
                  <Text style={styles.packageName}>{pkg.paket}</Text>
                  <Chip
                    label={pkg.destek}
                    color={pkg.highlight ? 'success' : 'info'}
                    size="small"
                  />
                </View>
                {pkg.highlight && (
                  <MaterialIcons name="workspace-premium" size={24} color={colors.success} />
                )}
              </View>

              <View style={styles.priceSection}>
                <Text style={[styles.price, { color: colors.primary }]}>
                  {billingPeriod === 'monthly' ? pkg.aylik : pkg.yillik}
                </Text>
                <Text style={[styles.pricePeriod, { color: colors.textSecondary }]}>
                  {billingPeriod === 'monthly' ? 'aylık' : 'yıllık'}
                </Text>
              </View>

              <View style={styles.features}>
                <View style={styles.feature}>
                  <MaterialIcons name="people" size={16} color={colors.border} />
                  <Text style={[styles.featureText, { color: colors.textSecondary }]}>Çalışan Limiti: {pkg.calisanLimiti}</Text>
                </View>
                <View style={styles.feature}>
                  <MaterialIcons name="location-on" size={16} color={colors.border} />
                  <Text style={[styles.featureText, { color: colors.textSecondary }]}>Lokasyon Limiti: {pkg.lokasyonLimiti}</Text>
                </View>
                <View style={styles.feature}>
                  <MaterialIcons name="nfc" size={16} color={colors.border} />
                  <Text style={[styles.featureText, { color: colors.textSecondary }]}>RFID Kart Limiti: {pkg.rfidKartLimiti}</Text>
                </View>
                <View style={styles.feature}>
                  <MaterialIcons name="build" size={16} color={colors.border} />
                  <Text style={[styles.featureText, { color: colors.textSecondary }]}>Donanım: {pkg.donanimFiyati}</Text>
                </View>
              </View>

              <Button
                title="Seç"
                onPress={() => handlePackageSelect(pkg.paket)}
                variant={selectedPackage === pkg.paket ? 'contained' : 'outlined'}
                style={styles.selectButton}
              />
            </Card>
          </TouchableOpacity>
        ))}
      </View>

      <View style={[styles.summaryContainer, { paddingHorizontal: spacing.lg }]}>
        <Card shadow="lg">
          <Text style={[styles.cardTitle, { color: colors.text }]}>Seçilen Paket</Text>
          <View style={[styles.summaryBox, { backgroundColor: colors.canvas, borderRadius: borderRadius.lg }]}>
            <Text style={[styles.summaryPackage, { color: colors.text }]}>{pkg?.paket}</Text>
            <Text style={[styles.summaryPrice, { color: colors.primary }]}>
              {billingPeriod === 'monthly' ? pkg?.aylik : pkg?.yillik}
            </Text>
            <Button
              title="Ödeme Yap"
              onPress={handlePayment}
              icon="payment"
              style={styles.paymentButton}
            />
          </View>
        </Card>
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
  pricingContainer: {
    marginTop: -16,
  },
  billingRow: {
    flexDirection: 'row',
    gap: 8,
  },
  billingButton: {},
  billingButtonText: {
    textAlign: 'center',
    fontWeight: '600',
  },
  packageCard: {
    marginBottom: 12,
  },
  card: {
    padding: 16,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  packageName: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  priceSection: {
    marginBottom: 12,
  },
  price: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  pricePeriod: {
    fontSize: 14,
  },
  features: {
    gap: 8,
  },
  feature: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  featureText: {
    marginLeft: 8,
  },
  selectButton: {
    marginTop: 16,
  },
  summaryContainer: {
    marginTop: 24,
    marginBottom: 24,
  },
  cardTitle: {
    fontWeight: 'bold',
    marginBottom: 12,
  },
  summaryBox: {
    padding: 16,
  },
  summaryPackage: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  summaryPrice: {
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 8,
  },
  paymentButton: {
    marginTop: 16,
  },
});
