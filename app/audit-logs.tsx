import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { MaterialIcons } from '@expo/vector-icons';
import { Card } from '@/components/ui';
import { api } from '@/services/api';

export default function AuditLogsScreen() {
  const [filter, setFilter] = useState('all');

  const { data: logs, isLoading } = useQuery({
    queryKey: ['audit-logs', filter],
    queryFn: () => api.get('/api/audit-logs'),
  });

  const getLogIcon = (action: string) => {
    switch (action.toLowerCase()) {
      case 'create':
        return 'add-circle';
      case 'update':
        return 'edit';
      case 'delete':
        return 'delete';
      case 'login':
        return 'login';
      case 'logout':
        return 'logout';
      default:
        return 'info';
    }
  };

  const getLogColor = (action: string) => {
    switch (action.toLowerCase()) {
      case 'create':
        return '#4caf50';
      case 'update':
        return '#2196f3';
      case 'delete':
        return '#f44336';
      case 'login':
        return '#9c27b0';
      case 'logout':
        return '#ff9800';
      default:
        return '#607d8b';
    }
  };

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleString('tr-TR');
  };

  return (
    <ScrollView className="flex-1 bg-gray-50">
      <View className="bg-primary-500 p-6 pb-8">
        <View>
          <Text className="text-white text-xl font-bold">Denetim Kayıtları</Text>
          <Text className="text-white/80 mt-1">Sistem aktivite logları</Text>
        </View>
      </View>

      <View className="px-4 mt-6 mb-6">
        <View className="flex-row gap-2 mb-4">
          {['all', 'create', 'update', 'delete'].map((item) => (
            <TouchableOpacity
              key={item}
              onPress={() => setFilter(item)}
              className={`px-4 py-2 rounded-full ${
                filter === item ? 'bg-primary-500' : 'bg-gray-200'
              }`}
            >
              <Text
                className={`text-sm font-medium ${
                  filter === item ? 'text-white' : 'text-gray-700'
                }`}
              >
                {item === 'all' ? 'Tümü' : item.charAt(0).toUpperCase() + item.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text className="text-lg font-bold text-gray-900 mb-3">
          Kayıtlar ({logs?.length || 0})
        </Text>

        {isLoading ? (
          <View className="py-8 items-center">
            <Text className="text-gray-600">Yükleniyor...</Text>
          </View>
        ) : logs?.length > 0 ? (
          logs.map((log: any, index: number) => (
            <Card key={log.ID || index} className="p-4 mb-3">
              <View className="flex-row items-start">
                <View
                  className="w-10 h-10 rounded-full items-center justify-center"
                  style={{ backgroundColor: `${getLogColor(log.Action)}20` }}
                >
                  <MaterialIcons
                    name={getLogIcon(log.Action)}
                    size={20}
                    color={getLogColor(log.Action)}
                  />
                </View>
                <View className="ml-3 flex-1">
                  <View className="flex-row justify-between items-start">
                    <Text className="font-semibold text-gray-900 flex-1">
                      {log.Action}
                    </Text>
                    <Text className="text-xs text-gray-500 ml-2">
                      {formatTimestamp(log.Timestamp)}
                    </Text>
                  </View>
                  <Text className="text-sm text-gray-600 mt-1">
                    {log.Entity}
                  </Text>
                  {log.Description && (
                    <Text className="text-sm text-gray-500 mt-1">
                      {log.Description}
                    </Text>
                  )}
                  {log.UserName && (
                    <View className="flex-row items-center mt-2">
                      <MaterialIcons name="person" size={14} color="#9e9e9e" />
                      <Text className="text-xs text-gray-500 ml-1">
                        {log.UserName}
                      </Text>
                    </View>
                  )}
                </View>
              </View>
            </Card>
          ))
        ) : (
          <View className="py-12 items-center">
            <MaterialIcons name="history" size={64} color="#d1d5db" />
            <Text className="text-gray-500 mt-4 text-lg">Kayıt bulunamadı</Text>
            <Text className="text-gray-400 mt-2">Denetim kayıtları burada görüntülenecek</Text>
          </View>
        )}
      </View>
    </ScrollView>
  );
}
