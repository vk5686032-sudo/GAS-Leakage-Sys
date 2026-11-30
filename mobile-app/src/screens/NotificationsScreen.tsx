import React, { useEffect, useState } from 'react';
import { View, Text, ActivityIndicator, FlatList, TouchableOpacity, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import api, { ApiResponse } from '../api/apiClient';

interface NotificationAttempt {
  _id: string;
  alertId: string;
  recipientType: 'OWNER' | 'PRIMARY' | 'SECONDARY';
  recipientName?: string;
  maskedRecipient: string;
  channel: 'SMS' | 'WHATSAPP' | 'EMAIL' | 'PUSH';
  status: 'QUEUED' | 'SENT_TO_PROVIDER' | 'DELIVERED' | 'FAILED';
  providerMessageId?: string;
  failureCode?: string;
  attemptedAt?: Date;
  deliveredAt?: Date;
}

const statusLabels: any = {
  QUEUED: { label: 'Queued', cls: 'bg-amber-100 text-amber-700' },
  SENT_TO_PROVIDER: { label: 'Sent', cls: 'bg-blue-100 text-blue-700' },
  DELIVERED: { label: 'Delivered', cls: 'bg-green-100 text-green-700' },
  FAILED: { label: 'Failed', cls: 'bg-red-100 text-red-700' },
};

export default function NotificationsScreen() {
  const { token } = useAuth();
  const [notifications, setNotifications] = useState<NotificationAttempt[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadNotifications = async () => {
      try {
        // API path: GET /api/notifications?limit=50
        const res = await api.get('/notifications?limit=50');
        const data = res.data.data || [];
        setNotifications(data.filter((item: NotificationAttempt) => item.channel === 'PUSH'));
        setLoading(false);
      } catch (err: any) {
        console.error('Failed to load notifications', err);
        setLoading(false);
      }
    };

    loadNotifications();
  }, [token]);

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  const getStatusStyle = (status: string) => {
    const s = statusLabels[status] || { label: status, cls: 'bg-gray-100 text-gray-700' };
    return s;
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#f8fafc' }}>
      <View style={{ padding: 16, backgroundColor: '#ffffff', marginBottom: 8 }}>
        <Text style={{ fontSize: 20, fontWeight: 'bold', color: '#0891b2' }}>
          Notification Outcomes
        </Text>
      </View>

      <View style={{ padding: 16, backgroundColor: '#ffffff' }}>
        {notifications.length === 0 ? (
          <Text style={{ color: '#64748b', padding: 20 }}>No notification attempts recorded yet.</Text>
        ) : (
          <FlatList
            data={notifications}
            keyExtractor={(item) => item._id}
            renderItem={({ item }) => {
              const s = getStatusStyle(item.status);

              return (
                <View style={{ padding: 12, backgroundColor: '#f8fafc', marginBottom: 8, borderRadius: 8 }}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                    <View>
                      <Text style={{ fontSize: 15, fontWeight: '600', color: '#0f172a' }}>
                        {item.recipientType === 'OWNER' ? 'You' : (item.recipientName || item.recipientType)}
                      </Text>
                      <Text style={{ fontSize: 12, color: '#64748b' }}>
                        {new Date(item.attemptedAt).toLocaleString()}
                      </Text>
                    </View>
                    <View>
                      <Text style={{ fontSize: 12, color: '#64748b' }}>
                        {item.channel}
                      </Text>
                    </View>
                  </View>
                  <View>
                    <Text
                      style={{
                        color: item.status === 'FAILED' ? '#dc2626' : '#0f172a',
                        fontSize: 11,
                        fontWeight: '600',
                      }}
                    >
                      {s.label}
                    </Text>
                  </View>
                </View>
              );
            }}
            contentContainerStyle={{ padding: 8 }}
          />
        )}
      </View>
    </View>
  );
}