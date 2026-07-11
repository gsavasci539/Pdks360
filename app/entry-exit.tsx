import React, { useState, useRef } from 'react';
import { View, Text, TouchableOpacity, Alert } from 'react-native';
import { CameraView, Camera } from 'expo-camera';
import { MaterialIcons } from '@expo/vector-icons';
import { Card, Button } from '@/components/ui';
import axios from 'axios';
import * as Location from 'expo-location';

export default function EntryExitScreen() {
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
      console.error('Location error:', error);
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

      const attRes = await axios.get('http://89.252.184.134:5001/attendance');
      const allAttendance = attRes.data.attendance || attRes.data || [];
      const records = allAttendance.filter((r: any) => String(r.EmployeeID) === String(employeeId));
      records.sort((a: any, b: any) => new Date(b.EntryTime || b.ExitTime) - new Date(a.EntryTime || a.ExitTime));
      const last = records[0];
      let endpoint = 'entry';
      if (last && last.EntryTime && !last.ExitTime) endpoint = 'exit';

      const postRes = await axios.post(`http://89.252.184.134:5001/attendance/${endpoint}`, { 
        employeeId,
        latitude: location?.latitude,
        longitude: location?.longitude,
      });
      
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
      <View className="flex-1 bg-gray-50 justify-center items-center">
        <Text>Kamera izni isteniyor...</Text>
      </View>
    );
  }

  if (hasPermission === false) {
    return (
      <View className="flex-1 bg-gray-50 justify-center items-center">
        <Text className="text-gray-600 mb-4">Kamera izni gerekli</Text>
        <Button title="İzin İste" onPress={requestCameraPermission} />
      </View>
    );
  }

  return (
    <View className="flex-1 bg-gray-50">
      <View className="bg-primary-500 p-6 pb-8">
        <Text className="text-white text-xl font-bold">QR ile Giriş/Çıkış</Text>
        <Text className="text-white/80 mt-1">QR kodu tarayarak giriş/çıkış yapın</Text>
      </View>

      <View className="px-4 -mt-4">
        <Card className="p-4">
          <View className="relative">
            <CameraView
              style={{ height: 300, borderRadius: 12 }}
              facing={facing}
              onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
              barcodeScannerSettings={{
                barcodeTypes: ['qr'],
              }}
            />
            <View className="absolute inset-0 flex items-center justify-center">
              <View className="w-48 h-48 border-2 border-white rounded-lg" />
            </View>
          </View>

          <View className="flex-row justify-center mt-4 gap-4">
            <TouchableOpacity
              onPress={() => setFacing(facing === 'back' ? 'front' : 'back')}
              className="bg-gray-200 p-3 rounded-full"
            >
              <MaterialIcons name="flip-camera-ios" size={24} color="#6b7280" />
            </TouchableOpacity>

            {scanned && (
              <TouchableOpacity
                onPress={() => setScanned(false)}
                className="bg-gray-200 p-3 rounded-full"
              >
                <MaterialIcons name="qr-code-scanner" size={24} color="#6b7280" />
              </TouchableOpacity>
            )}
          </View>

          {result && (
            <View className="mt-4 bg-green-50 p-3 rounded-lg">
              <Text className="text-green-600 text-center font-semibold">{result}</Text>
            </View>
          )}

          {error && (
            <View className="mt-4 bg-red-50 p-3 rounded-lg">
              <Text className="text-red-600 text-center font-semibold">{error}</Text>
            </View>
          )}
        </Card>
      </View>

      <View className="px-4 mt-6 mb-6">
        <Card className="p-4 items-center">
          <Text className="text-gray-600 mb-2">QR kodu kameraya yaklaştırın</Text>
          <MaterialIcons name="qr-code-scanner" size={48} color="#d1d5db" />
        </Card>
      </View>
    </View>
  );
}
