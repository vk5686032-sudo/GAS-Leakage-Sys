import React, { useEffect, useState } from 'react';
import { View, Text, ActivityIndicator, FlatList, TouchableOpacity, Alert as AlertDialog } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import api, { ApiResponse } from '../api/apiClient';

// Types
interface Alert {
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
}

export default function AlertsScreen() {
  const { token } = useAuth();
  const navigation = useNavigation();
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadAlerts = async () => {
      try {
        // API path: GET /api/alerts?limit=50
        const res = await api.get('/alerts?limit=50');
        const data = res.data.data || [];
        setAlerts(data as Alert[]);
        setLoading(false);
      } catch (error: any) {
        console.error('Failed to load alerts', error);
        setLoading(false);
      }
    };

    loadAlerts();
  }, [token]);

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  const handleAlertPress = (alert: Alert) => {
    navigation.navigate('AlertDetail', { alertId: alert._id });
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#f8fafc' }}>
      <View style={{ padding: 16, backgroundColor: '#ffffff', marginBottom: 8 }}>
        <Text style={{ fontSize: 20, fontWeight: 'bold', color: '#0891b2' }}>
          Alert History
        </Text>
      </View>

      <View style={{ padding: 16, backgroundColor: '#ffffff' }}>
        {alerts.length === 0 ? (
          <Text style={{ color: '#64748b', padding: 20 }}>No alerts recorded yet.</Text>
        ) : (
          <FlatList
            data={alerts}
            keyExtractor={(item) => item._id}
            renderItem={({ item }) => {
              const status = item.status;
              const isActive = status === 'ACTIVE';

              return (
                <TouchableOpacity
                  onPress={() => handleAlertPress(item)}
                  style={{
                    padding: 12,
                    backgroundColor: isActive ? '#fee2e2' : '#d1f2eb',
                    borderRadius: 8,
                    marginBottom: 8,
                  }}
                >
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                    <View>
                      <Text style={{ fontSize: 16, fontWeight: 'bold', color: '#0f172a' }}>{item.status}</Text>
                      <Text style={{ fontSize: 14, color: '#64748b' }}>
                        Trigger: {item.triggerValue} {item.unit}
                      </Text>
                    </View>
                    <View>
                      <Text style={{ fontSize: 14, color: '#64748b' }}>
                        {new Date(item.startedAt).toLocaleString()}
                      </Text>
                      {item.clearedAt && (
                        <Text style={{ fontSize: 14, color: '#64748b' }}>
                          Cleared: {new Date(item.clearedAt).toLocaleString()}
                        </Text>
                      )}
                    </View>
                  </View>
                  <Text style={{ fontSize: 12, color: isActive ? '#dc2626' : '#10b981' }}>
                    Peak: {item.peakValue || item.triggerValue} {item.unit}
                  </Text>
                </TouchableOpacity>
              );
            }}
            contentContainerStyle={{ padding: 8 }}
          />
        )}
      </View>
    </View>
  );
}