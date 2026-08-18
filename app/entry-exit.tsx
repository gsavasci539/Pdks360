import React, { useState, useRef } from 'react';
import { View, Text, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import { CameraView, Camera } from 'expo-camera';
import { MaterialIcons } from '@expo/vector-icons';
import { Card, Button } from '@/components/ui';
import { attendanceEntryAPI } from '@/services/api';
import * as Location from 'expo-location';
import { useTheme } from '@/components/ui/ThemeProvider';

export default function EntryExitScreen() {
  const { colors, spacing, borderRadius } = useTheme();
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [scanned, setScanned] = useState(false);
  const [facing, setFacing] = useState<'back' | 'front'>('back');
  const [location, setLocation] = useState<any>(null);
  const [result, setResult] = useState('');
  const [error, setError] = useState('');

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
      let employeeId = data;
      try {
        const parsed = JSON.parse(data);
        if (parsed.employeeId) employeeId = parsed.employeeId;
      } catch (e) {}

      const attRes = await attendanceEntryAPI.getAttendance();
      const allAttendance = attRes.attendance || attRes || [];
      const records = allAttendance.filter((r: any) => String(r.EmployeeID) === String(employeeId));
      records.sort((a: any, b: any) => {
        const dateA = new Date(a.EntryTime || a.ExitTime).getTime();
        const dateB = new Date(b.EntryTime || b.ExitTime).getTime();
        return dateB - dateA;
      });
      const last = records[0];
      let endpoint = 'entry';
      if (last && last.EntryTime && !last.ExitTime) endpoint = 'exit';

      if (endpoint === 'entry') {
        await attendanceEntryAPI.entry({
          employeeId,
          latitude: location?.latitude,
          longitude: location?.longitude,
        });
      } else {
        await attendanceEntryAPI.exit({
          employeeId,
          latitude: location?.latitude,
          longitude: location?.longitude,
        });
      }
      
      setResult(endpoint === 'entry' ? 'Giriş kaydedildi!' : 'Çıkış kaydedildi!');
      setError('');
    } catch (err: any) {
      setResult('');
      setError(err.response?.data?.message || 'Bir hata oluştu');
    }
  };

  React.useEffect(() => {
    requestCameraPermission();
    getCurrentLocation();
  }, []);

  if (hasPermission === null) {
    return (
      <View style={[styles.permissionContainer, { backgroundColor: colors.canvas }]}>
        <Text style={{ color: colors.text }}>Kamera izni isteniyor...</Text>
      </View>
    );
  }

  if (hasPermission === false) {
    return (
      <View style={[styles.permissionContainer, { backgroundColor: colors.canvas }]}>
        <Text style={[styles.permissionText, { color: colors.textSecondary }]}>Kamera izni gerekli</Text>
        <Button title="İzin İste" onPress={requestCameraPermission} />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.canvas }]}>
      <View style={[styles.header, { backgroundColor: colors.primary }]}>
        <Text style={styles.headerTitle}>QR ile Giriş/Çıkış</Text>
        <Text style={styles.headerSubtitle}>QR kodu tarayarak giriş/çıkış yapın</Text>
      </View>

      <View style={[styles.cameraContainer, { paddingHorizontal: spacing.lg }]}>
        <Card shadow="lg">
          <View style={styles.cameraWrapper}>
            <CameraView
              style={styles.camera}
              facing={facing}
              onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
              barcodeScannerSettings={{
                barcodeTypes: ['qr'],
              }}
            />
            <View style={styles.cameraOverlay}>
              <View style={[styles.scanFrame, { borderColor: 'white', borderRadius: borderRadius.lg }]} />
            </View>
          </View>

          <View style={styles.cameraControls}>
            <TouchableOpacity
              onPress={() => setFacing(facing === 'back' ? 'front' : 'back')}
              style={[styles.controlButton, { backgroundColor: colors.border, borderRadius: borderRadius.round, padding: spacing.md }]}
              activeOpacity={0.6}
            >
              <MaterialIcons name="flip-camera-ios" size={24} color={colors.textSecondary} />
            </TouchableOpacity>

            {scanned && (
              <TouchableOpacity
                onPress={() => setScanned(false)}
                style={[styles.controlButton, { backgroundColor: colors.border, borderRadius: borderRadius.round, padding: spacing.md }]}
                activeOpacity={0.6}
              >
                <MaterialIcons name="qr-code-scanner" size={24} color={colors.textSecondary} />
              </TouchableOpacity>
            )}
          </View>

          {result && (
            <View style={[styles.resultContainer, { backgroundColor: `${colors.success}20`, borderRadius: borderRadius.lg, padding: spacing.md, marginTop: spacing.md }]}>
              <Text style={[styles.resultText, { color: colors.success }]}>{result}</Text>
            </View>
          )}

          {error && (
            <View style={[styles.errorContainer, { backgroundColor: `${colors.error}20`, borderRadius: borderRadius.lg, padding: spacing.md, marginTop: spacing.md }]}>
              <Text style={[styles.errorText, { color: colors.error }]}>{error}</Text>
            </View>
          )}
        </Card>
      </View>

      <View style={[styles.infoContainer, { paddingHorizontal: spacing.lg }]}>
        <Card shadow="sm">
          <Text style={[styles.infoText, { color: colors.textSecondary }]}>QR kodu kameraya yaklaştırın</Text>
          <MaterialIcons name="qr-code-scanner" size={48} color={colors.border} />
        </Card>
      </View>
    </View>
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
  permissionContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  permissionText: {
    marginBottom: 16,
  },
  cameraContainer: {
    marginTop: -16,
  },
  cameraWrapper: {
    position: 'relative',
  },
  camera: {
    height: 300,
  },
  cameraOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scanFrame: {
    width: 192,
    height: 192,
    borderWidth: 2,
    backgroundColor: 'transparent',
  },
  cameraControls: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 16,
    gap: 16,
  },
  controlButton: {},
  resultContainer: {},
  resultText: {
    textAlign: 'center',
    fontWeight: '600',
  },
  errorContainer: {},
  errorText: {
    textAlign: 'center',
    fontWeight: '600',
  },
  infoContainer: {
    marginTop: 24,
    marginBottom: 24,
  },
  infoText: {
    marginBottom: 8,
  },
});
