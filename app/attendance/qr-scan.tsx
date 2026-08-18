import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Alert, TouchableOpacity } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { CameraView, Camera } from 'expo-camera';
import { MaterialIcons } from '@expo/vector-icons';
import { attendanceAPI } from '@/services/api';
import * as Location from 'expo-location';
import { useTheme } from '@/components/ui/ThemeProvider';

export default function QRScanScreen() {
  const router = useRouter();
  const { colors, spacing, borderRadius } = useTheme();
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [scanned, setScanned] = useState(false);
  const [facing, setFacing] = useState<'back' | 'front'>('back');
  const [location, setLocation] = useState<any>(null);

  useEffect(() => {
    requestCameraPermission();
    getCurrentLocation();
  }, []);

  const requestCameraPermission = async () => {
    const { status } = await Camera.requestCameraPermissionsAsync();
    setHasPermission(status === 'granted');
  };

  const getCurrentLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        const currentLocation = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.High,
        });
        setLocation({
          latitude: currentLocation.coords.latitude,
          longitude: currentLocation.coords.longitude,
        });
      }
    } catch (error) {
      // Silent fail - location error
    }
  };

  const handleBarCodeScanned = async ({ data }: { data: string }) => {
    if (scanned) return;
    
    setScanned(true);
    
    try {
      // Parse QR data (expected format: employeeId or attendance code)
      const employeeId = data;
      
      if (!location) {
        Alert.alert('Hata', 'Konum bilgisi alınamadı');
        setScanned(false);
        return;
      }

      // Determine if check-in or check-out based on time or user action
      // For simplicity, we'll check with the server
      const response = await attendanceAPI.checkIn({
        employeeId,
        latitude: location.latitude,
        longitude: location.longitude,
      });

      Alert.alert(
        'Başarılı',
        response.message || 'Giriş/Çıkış başarıyla kaydedildi',
        [
          {
            text: 'Tamam',
            onPress: () => router.back(),
          },
        ]
      );
    } catch (error: any) {
      Alert.alert(
        'Hata',
        error.response?.data?.message || error.message || 'İşlem başarısız'
      );
      setScanned(false);
    }
  };

  if (hasPermission === null) {
    return (
      <View style={[styles.container, { backgroundColor: 'black' }]}>
        <Text style={{ color: 'white' }}>Kamera izni isteniyor...</Text>
      </View>
    );
  }

  if (hasPermission === false) {
    return (
      <View style={[styles.container, { backgroundColor: 'black' }]}>
        <Text style={[styles.message, { color: 'white' }]}>Kamera izni gerekli</Text>
        <TouchableOpacity
          style={{ backgroundColor: colors.primary, borderRadius: borderRadius.lg, paddingHorizontal: spacing.xl, paddingVertical: spacing.md, marginTop: spacing.xl }}
          onPress={requestCameraPermission}
          activeOpacity={0.6}
        >
          <Text style={styles.buttonText}>İzin İste</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: 'black' }]}>
      <CameraView
        style={styles.camera}
        facing={facing}
        onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
        barcodeScannerSettings={{
          barcodeTypes: ['qr'],
        }}
      >
        <View style={styles.overlay}>
          <View style={[styles.scanArea, { borderColor: 'white', borderRadius: borderRadius.lg }]} />
        </View>
      </CameraView>

      <View style={styles.controls}>
        <TouchableOpacity
          style={[styles.controlButton, { borderRadius: borderRadius.round }]}
          onPress={() => setFacing(facing === 'back' ? 'front' : 'back')}
          activeOpacity={0.6}
        >
          <MaterialIcons name="flip-camera-ios" size={32} color="white" />
        </TouchableOpacity>

        {scanned && (
          <TouchableOpacity
            style={styles.controlButton}
            onPress={() => setScanned(false)}
          >
            <MaterialIcons name="qr-code-scanner" size={32} color="white" />
          </TouchableOpacity>
        )}

        <TouchableOpacity
          style={[styles.controlButton, { borderRadius: borderRadius.round }]}
          onPress={() => router.back()}
          activeOpacity={0.6}
        >
          <MaterialIcons name="close" size={32} color="white" />
        </TouchableOpacity>
      </View>

      <View style={styles.info}>
        <Text style={styles.infoText}>QR kodu kameraya yaklaştırın</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  camera: {
    flex: 1,
  },
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scanArea: {
    width: 250,
    height: 250,
    borderWidth: 2,
    backgroundColor: 'transparent',
  },
  controls: {
    position: 'absolute',
    bottom: 80,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 40,
  },
  controlButton: {
    width: 56,
    height: 56,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  info: {
    position: 'absolute',
    bottom: 30,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  infoText: {
    color: 'white',
    fontSize: 16,
    textAlign: 'center',
  },
  message: {
    fontSize: 18,
    textAlign: 'center',
    marginHorizontal: 20,
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
});
