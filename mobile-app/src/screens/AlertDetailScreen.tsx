import React, { useEffect, useState } from 'react';
import { View, Text, ActivityIndicator, StyleSheet, FlatList } from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import api, { ApiResponse } from '../api/apiClient';

interface AlertDetail {
  _id: string;
  ownerId: string;
  deviceId: string;
  status: 'ACTIVE' | 'CLEARED';
  triggerReadingId: string;
  triggerValue: number;
  unit: string;
  thresholdValue: number;
  startedAt: Date;
  clearedAt?: Date;
  peakValue?: number | null;
  createdAt: Date;
  updatedAt: Date;
}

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
  QUEUED: { label: 'Queued' },
  SENT_TO_PROVIDER: { label: 'Sent' },
  DELIVERED: { label: 'Delivered' },
  FAILED: { label: 'Failed' },
};

export default function AlertDetailScreen() {  const { token } = useAuth();
  const route = useRoute<{ alertId: string }>();
  const alertId = route.params?.alertId;
  const navigation = useNavigation();

  const [alert, setAlert] = useState<AlertDetail | null>(null);
  const [notifications, setNotifications] = useState<NotificationAttempt[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!alertId) return;

    const loadAlert = async () => {
      try {
        const res = await api.get(`/alerts/${alertId}`);
        const data = res.data.data || {};
        setAlert(data as AlertDetail);

        const notifRes = await api.get('/notifications');
        const notifData = notifRes.data.data || [];
        const alertNotifications = notifData.filter(
          (n: any) => n.alertId === alertId && n.channel === 'PUSH'
        ) as NotificationAttempt[];
        setNotifications(alertNotifications);
        setLoading(false);
      } catch (error: any) {
        console.error('Failed to load alert', error);
        setLoading(false);
      }
    };

    loadAlert();
  }, [alertId, token]);

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (!alert) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <Text style={{ color: '#dc2626', fontSize: 18 }}>Alert not found</Text>
      </View>
    );
  }

  const statusInfo = alert.status === 'ACTIVE' ? 'ACTIVE' : 'CLEARED';
  const isActive = alert.status === 'ACTIVE';

  return (
    <View style={{ flex: 1, backgroundColor: '#f8fafc' }}>
      <View style={{ padding: 16, backgroundColor: '#ffffff', marginBottom: 8 }}>
        <Text style={{ fontSize: 20, fontWeight: 'bold', color: '#0891b2' }}>
          Alert Details
        </Text>
      </View>

      <View style={{ padding: 16, backgroundColor: '#ffffff' }}>
        {/* Alert status badge */}
        <View style={styles.badgeContainer}>
          <Text style={[styles.badgeText, isActive ? styles.badgeActive : styles.badgeCleared]}>
            {statusInfo}
          </Text>
        </View>

        {/* Trigger info */}
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Trigger Value</Text>
          <Text style={styles.detailValue}>{alert.triggerValue} {alert.unit}</Text>
        </View>

        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Threshold</Text>
          <Text style={styles.detailValue}>{alert.thresholdValue}</Text>
        </View>

        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Peak Value</Text>
          <Text style={styles.detailValue}>
            {alert.peakValue !== undefined ? alert.peakValue + ' ' + alert.unit : 'N/A'}
          </Text>
        </View>

        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Started</Text>
          <Text style={styles.detailValue}>
            {new Date(alert.startedAt).toLocaleString()}
          </Text>
        </View>

        {alert.clearedAt && (
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Cleared</Text>
            <Text style={styles.detailValue}>
              {new Date(alert.clearedAt).toLocaleString()}
            </Text>
          </View>
        )}

        {/* Associated notifications */}
        <View style={styles.sectionTitle}>Associated Notification Attempts</View>

        {notifications.length === 0 ? (
          <Text style={{ color: '#64748b', padding: 12 }}>No notification attempts for this alert.</Text>
        ) : (
          <FlatList
            data={notifications}
            keyExtractor={(item) => item._id}
            renderItem={({ item }) => {
              const s = statusLabels[item.status] || { label: item.status, cls: 'bg-gray-100 text-gray-700' };

              return (
                <View style={styles.notifItem}>
                  <View style={styles.notifInfo}>
                    <Text style={styles.notifRecipient}>
                      {item.recipientType === 'OWNER' ? 'You' : (item.recipientName || item.recipientType)}
                    </Text>
                    <Text style={styles.notifChannel}>
                      Channel: {item.channel}
                    </Text>
                  </View>
                  <View style={styles.notifStatus}>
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
                  {item.deliveredAt && (
                    <Text style={styles.notifDelivered}>
                      Delivered: {new Date(item.deliveredAt).toLocaleString()}
                    </Text>
                  )}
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

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  badgeContainer: {
    padding: 8,
    borderRadius: 20,
    marginBottom: 16,
    textAlign: 'center',
  },
  badgeActive: {
    backgroundColor: '#fee2e2',
    color: '#dc2626',
    fontSize: 12,
    fontWeight: '600',
    padding: '4px 8px',
  },
  badgeCleared: {
    backgroundColor: '#d1f2eb',
    color: '#10b981',
    fontSize: 12,
    fontWeight: '600',
    padding: '4px 8px',
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  detailLabel: {
    fontSize: 14,
    color: '#64748b',
  },
  detailValue: {
    fontSize: 14,
    color: '#0f172a',
    fontWeight: '500',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0f172a',
    marginBottom: 12,
  },
  notifItem: {
    padding: 12,
    backgroundColor: '#f8fafc',
    marginBottom: 8,
    borderRadius: 8,
  },
  notifInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  notifRecipient: {
    fontSize: 14,
    color: '#0f172a',
    fontWeight: '500',
  },
  notifChannel: {
    fontSize: 11,
    color: '#64748b',
    marginLeft: 6,
  },
  notifStatus: {
    marginTop: 4,
    alignSelf: 'flex-end',
  },
  notifDelivered: {
    fontSize: 11,
    color: '#059669',
    marginTop: 2,
  },
});