import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, RefreshControl, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { MaterialIcons } from '@expo/vector-icons';
import { Card, StatCard, QuickAction } from '@/components/ui';
import { useAuth } from '@/store/authStore';
import { dashboardAPI } from '@/services/api';
import { formatCurrency, formatDate } from '@/utils/helpers';

export default function DashboardScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const [refreshing, setRefreshing] = useState(false);

  const { data: stats, isLoading, refetch } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: dashboardAPI.getStats,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const quickActions = [
    {
      id: 'attendance',
      title: 'Giriş/Çıkış',
      icon: 'access-time',
      color: '#2196f3',
      route: '/(tabs)/attendance',
    },
    {
      id: 'leave',
      title: 'İzin Talebi',
      icon: 'event-note',
      color: '#e91e63',
      route: '/(tabs)/leave',
    },
    {
      id: 'employees',
      title: 'Personel',
      icon: 'people',
      color: '#4caf50',
      route: '/(tabs)/employees',
    },
    {
      id: 'reports',
      title: 'Raporlar',
      icon: 'assessment',
      color: '#ff9800',
      route: '/reports/overview',
    },
  ];

  if (isLoading) {
    return (
      <View className="flex-1 bg-gray-50 justify-center items-center">
        <Text className="text-gray-600">Yükleniyor...</Text>
      </View>
    );
  }

  return (
    <ScrollView
      className="flex-1 bg-gray-50"
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      {/* Header */}
      <View className="bg-primary-500 p-6 pb-12 rounded-b-3xl">
        <View className="flex-row justify-between items-start">
          <View>
            <Text className="text-white text-lg opacity-90">Hoş Geldiniz,</Text>
            <Text className="text-white text-2xl font-bold mt-1">
              {user?.firstName || user?.email || 'Kullanıcı'}
            </Text>
          </View>
          <TouchableOpacity
            onPress={() => router.push('/(tabs)/profile')}
            className="w-12 h-12 bg-white/20 rounded-full items-center justify-center"
          >
            <MaterialIcons name="person" size={24} color="white" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Stats Cards */}
      <View className="px-4 -mt-8">
        <View className="flex-row gap-3">
          <StatCard
            title="Toplam Personel"
            value={stats?.employeeCount || 0}
            icon="people"
            color="#2196f3"
            className="flex-1"
          />
          <StatCard
            title="Bugün Giriş"
            value={stats?.todayPresent || 0}
            icon="login"
            color="#4caf50"
            className="flex-1"
          />
        </View>

        <View className="flex-row gap-3 mt-3">
          <StatCard
            title="İzinli"
            value={stats?.onLeave || 0}
            icon="event-note"
            color="#e91e63"
            className="flex-1"
          />
          <StatCard
            title="Geciken"
            value={stats?.lateArrivals || 0}
            icon="schedule"
            color="#ff9800"
            className="flex-1"
          />
        </View>
      </View>

      {/* Quick Actions */}
      <View className="px-4 mt-6">
        <Text className="text-lg font-bold text-gray-900 mb-3">Hızlı İşlemler</Text>
        <View className="flex-row gap-3">
          {quickActions.map((action) => (
            <QuickAction
              key={action.id}
              title={action.title}
              icon={action.icon}
              color={action.color}
              onPress={() => router.push(action.route)}
              className="flex-1"
            />
          ))}
        </View>
      </View>

      {/* Recent Activities */}
      <View className="px-4 mt-6 mb-6">
        <View className="flex-row justify-between items-center mb-3">
          <Text className="text-lg font-bold text-gray-900">Son Hareketler</Text>
          <TouchableOpacity onPress={() => router.push('/(tabs)/attendance')}>
            <Text className="text-primary-600 font-semibold">Tümünü Gör</Text>
          </TouchableOpacity>
        </View>

        <Card className="p-4">
          {stats?.recentActivities?.length > 0 ? (
            stats.recentActivities.map((activity: any, index: number) => (
              <View
                key={index}
                className={`flex-row items-center py-3 ${
                  index < stats.recentActivities.length - 1 ? 'border-b border-gray-100' : ''
                }`}
              >
                <View
                  className={`w-10 h-10 rounded-full items-center justify-center ${
                    activity.type === 'entry' ? 'bg-green-100' : 'bg-red-100'
                  }`}
                >
                  <MaterialIcons
                    name={activity.type === 'entry' ? 'login' : 'logout'}
                    size={20}
                    color={activity.type === 'entry' ? '#4caf50' : '#f44336'}
                  />
                </View>
                <View className="ml-3 flex-1">
                  <Text className="font-semibold text-gray-900">{activity.employeeName}</Text>
                  <Text className="text-sm text-gray-600">{activity.department}</Text>
                </View>
                <View className="text-right">
                  <Text className="font-semibold text-gray-900">
                    {formatDate(activity.time, 'HH:mm')}
                  </Text>
                  <Text className="text-sm text-gray-600">
                    {activity.type === 'entry' ? 'Giriş' : 'Çıkış'}
                  </Text>
                </View>
              </View>
            ))
          ) : (
            <View className="py-8 items-center">
              <MaterialIcons name="history" size={48} color="#d1d5db" />
              <Text className="text-gray-500 mt-2">Henüz hareket yok</Text>
            </View>
          )}
        </Card>
      </View>

      {/* Upcoming Events */}
      <View className="px-4 mb-6">
        <Text className="text-lg font-bold text-gray-900 mb-3">Yaklaşan Olaylar</Text>
        <Card className="p-4">
          {stats?.upcomingEvents?.length > 0 ? (
            stats.upcomingEvents.map((event: any, index: number) => (
              <View
                key={index}
                className={`flex-row items-center py-3 ${
                  index < stats.upcomingEvents.length - 1 ? 'border-b border-gray-100' : ''
                }`}
              >
                <View
                  className={`w-10 h-10 rounded-full items-center justify-center ${
                    event.type === 'leave' ? 'bg-purple-100' : 'bg-blue-100'
                  }`}
                >
                  <MaterialIcons
                    name={event.type === 'leave' ? 'event-note' : 'event'}
                    size={20}
                    color={event.type === 'leave' ? '#9c27b0' : '#2196f3'}
                  />
                </View>
                <View className="ml-3 flex-1">
                  <Text className="font-semibold text-gray-900">{event.title}</Text>
                  <Text className="text-sm text-gray-600">{event.description}</Text>
                </View>
                <View className="text-right">
                  <Text className="font-semibold text-gray-900">
                    {formatDate(event.date, 'DD MMM')}
                  </Text>
                  <Text className="text-sm text-gray-600">{event.daysLeft} gün kaldı</Text>
                </View>
              </View>
            ))
          ) : (
            <View className="py-8 items-center">
              <MaterialIcons name="event" size={48} color="#d1d5db" />
              <Text className="text-gray-500 mt-2">Yaklaşan olay yok</Text>
            </View>
          )}
        </Card>
      </View>
    </ScrollView>
  );
}
