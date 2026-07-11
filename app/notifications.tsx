import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { MaterialIcons } from '@expo/vector-icons';
import { Card } from '@/components/ui';
import { api } from '@/services/api';

export default function NotificationsScreen() {
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState('all');

  const { data: notifications, isLoading } = useQuery({
    queryKey: ['notifications', filter],
    queryFn: () => api.get(`/api/notifications?filter=${filter}`),
  });

  const markAsReadMutation = useMutation({
    mutationFn: (id: string) => api.put(`/api/notifications/${id}/read`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });

  const markAllAsReadMutation = useMutation({
    mutationFn: () => api.put('/api/notifications/mark-all-read'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });

  const handleMarkAsRead = (notification: any) => {
    if (!notification.IsRead) {
      markAsReadMutation.mutate(notification.ID);
    }
  };

  const handleMarkAllAsRead = () => {
    markAllAsReadMutation.mutate();
  };

  const getNotificationIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case 'leave':
        return 'event-busy';
      case 'attendance':
        return 'schedule';
      case 'system':
        return 'settings';
      case 'alert':
        return 'warning';
      case 'success':
        return 'check-circle';
      default:
        return 'notifications';
    }
  };

  const getNotificationColor = (type: string) => {
    switch (type.toLowerCase()) {
      case 'leave':
        return '#9c27b0';
      case 'attendance':
        return '#2196f3';
      case 'system':
        return '#607d8b';
      case 'alert':
        return '#f44336';
      case 'success':
        return '#4caf50';
      default:
        return '#ff9800';
    }
  };

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Az önce';
    if (diffMins < 60) return `${diffMins} dakika önce`;
    if (diffHours < 24) return `${diffHours} saat önce`;
    if (diffDays < 7) return `${diffDays} gün önce`;
    return date.toLocaleDateString('tr-TR');
  };

  return (
    <ScrollView className="flex-1 bg-gray-50">
      <View className="bg-primary-500 p-6 pb-8">
        <View className="flex-row justify-between items-start">
          <View>
            <Text className="text-white text-xl font-bold">Bildirimler</Text>
            <Text className="text-white/80 mt-1">Sistem bildirimleri</Text>
          </View>
          <TouchableOpacity
            onPress={handleMarkAllAsRead}
            className="bg-white/20 px-3 py-2 rounded-lg"
          >
            <Text className="text-white text-sm font-medium">Tümünü Oku</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View className="px-4 mt-6 mb-6">
        <View className="flex-row gap-2 mb-4">
          {['all', 'unread', 'leave', 'attendance', 'system'].map((item) => (
            <TouchableOpacity
              key={item}
              onPress={() => setFilter(item)}
              className={`px-3 py-2 rounded-full ${
                filter === item ? 'bg-primary-500' : 'bg-gray-200'
              }`}
            >
              <Text
                className={`text-xs font-medium ${
                  filter === item ? 'text-white' : 'text-gray-700'
                }`}
              >
                {item === 'all' ? 'Tümü' : item === 'unread' ? 'Okunmamış' : 
                 item === 'leave' ? 'İzin' : item === 'attendance' ? 'Yoklama' : 'Sistem'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text className="text-lg font-bold text-gray-900 mb-3">
          Bildirimler ({notifications?.length || 0})
        </Text>

        {isLoading ? (
          <View className="py-8 items-center">
            <Text className="text-gray-600">Yükleniyor...</Text>
          </View>
        ) : notifications?.length > 0 ? (
          notifications.map((notification: any, index: number) => (
            <TouchableOpacity
              key={notification.ID || index}
              onPress={() => handleMarkAsRead(notification)}
              className={`mb-3 ${!notification.IsRead ? 'bg-blue-50' : ''}`}
            >
              <Card className={`p-4 ${!notification.IsRead ? 'border-l-4 border-blue-500' : ''}`}>
                <View className="flex-row items-start">
                  <View
                    className="w-10 h-10 rounded-full items-center justify-center"
                    style={{ backgroundColor: `${getNotificationColor(notification.Type)}20` }}
                  >
                    <MaterialIcons
                      name={getNotificationIcon(notification.Type)}
                      size={20}
                      color={getNotificationColor(notification.Type)}
                    />
                  </View>
                  <View className="ml-3 flex-1">
                    <View className="flex-row justify-between items-start">
                      <Text className="font-semibold text-gray-900 flex-1">
                        {notification.Title}
                      </Text>
                      {!notification.IsRead && (
                        <View className="w-2 h-2 bg-blue-500 rounded-full ml-2 mt-2" />
                      )}
                    </View>
                    <Text className="text-sm text-gray-600 mt-1">
                      {notification.Message}
                    </Text>
                    <View className="flex-row items-center mt-2">
                      <MaterialIcons name="schedule" size={12} color="#9e9e9e" />
                      <Text className="text-xs text-gray-500 ml-1">
                        {formatTimestamp(notification.CreatedAt)}
                      </Text>
                    </View>
                  </View>
                </View>
              </Card>
            </TouchableOpacity>
          ))
        ) : (
          <View className="py-12 items-center">
            <MaterialIcons name="notifications-none" size={64} color="#d1d5db" />
            <Text className="text-gray-500 mt-4 text-lg">Bildirim bulunamadı</Text>
            <Text className="text-gray-400 mt-2">Yeni bildirimler burada görüntülenecek</Text>
          </View>
        )}
      </View>
    </ScrollView>
  );
}
