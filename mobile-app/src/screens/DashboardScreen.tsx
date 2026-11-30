import React, { useEffect, useState } from 'react';
import { View, Text, ActivityIndicator, RefreshControl, FlatList, TouchableOpacity, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import api, { ApiResponse, PaginatedResponse } from '../api/apiClient';
import GasGauge from '../components/dashboard/GasGauge';
import StatusCard from '../components/dashboard/StatusCard';
import DangerBanner from '../components/dashboard/DangerBanner';
import { on, SocketEvent, initSocketIo } from '../services/socketService';

// Types
interface Reading {
  _id: string;
  deviceId: string;
  reading: number;
  unit: string;
  gasPercentage: number | null;
  monitoringStatus: 'SAFE' | 'DANGER' | 'UNKNOWN';
  sensorStatus: 'OK' | 'ERROR' | 'UNKNOWN';
  recordedAt: Date;
  receivedAt: Date;
}

interface DashboardData {
  latestReading: Reading | null;
  monitoringState: 'SAFE' | 'DANGER' | 'UNKNOWN';
  device: { status: string; wifiConnected: boolean; lastSeenAt: string | null };
  threshold: number;
  readings: Reading[];
}

export default function DashboardScreen() {
  const { token } = useAuth();
  const [dashboard, setDashboard] = useState<DashboardData>({
    latestReading: null,
    monitoringState: 'UNKNOWN',
    device: { status: 'OFFLINE', wifiConnected: false, lastSeenAt: null },
    threshold: 500,
    readings: [],
  });
  const [refreshing, setRefreshing] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [loading, setLoading] = useState(true);

  const navigation = useNavigation();

  // Initialize Socket.IO on mount
  useEffect(() => {
    const sock = initSocketIo();
    setIsConnected(!!sock?.connected);

    // Refresh dashboard whenever the backend pushes new data
    on(SocketEvent.ReadingNew, () => {
      loadData();
      setIsConnected(true);
    });
    on(SocketEvent.MonitoringStatus, () => {
      loadData();
      setIsConnected(true);
    });
  }, [token]);

  // Load dashboard data
  const loadData = async () => {
    try {
      const dashRes = await api.get('/device/dashboard');
      const d = dashRes.data?.data || {};

      setDashboard(prev => ({
        ...prev,
        latestReading: d.latestReading || null,
        monitoringState: d.monitoringState || 'UNKNOWN',
        device: d.device || {
          status: 'OFFLINE',
          wifiConnected: false,
          lastSeenAt: null,
        },
        threshold: d.threshold || 500,
      }));

      const readRes = await api.get('/device/readings?limit=20');
      const readingsData = readRes.data?.data || {};

      setDashboard(prev => ({
        ...prev,
        readings: readingsData.readings || [],
      }));

      setLoading(false);
      setRefreshing(false);
    } catch (error: any) {
      console.error('Failed to load dashboard data', error);
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [token]);

  // Pull-to-refresh
  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  const latest = dashboard.latestReading;
  const gaugeReading = latest ? { value: latest.reading, unit: latest.unit } : null;

  return (
    <View style={{ flex: 1, backgroundColor: '#f8fafc' }}>
      {/* Header with refresh button and connection status */}
      <View style={{ padding: 16, backgroundColor: '#ffffff', marginBottom: 8 }}>
        <Text style={{ fontSize: 20, fontWeight: 'bold', color: '#0891b2' }}>
          Dashboard
        </Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', marginLeft: 16 }}>
          <Text style={{ color: isConnected ? '#10b981' : '#64748b', fontSize: 14 }}>
            {'• ' + (isConnected ? 'Connected' : 'Disconnected')}
          </Text>
        </View>
        <TouchableOpacity onPress={onRefresh} style={{ marginLeft: 16, alignSelf: 'flex-right' }}>
          <Text style={{ color: '#0891b2' }}>↻</Text>
        </TouchableOpacity>
      </View>

      <View style={{ padding: 16 }}>
        <GasGauge reading={gaugeReading} monitoringState={dashboard.monitoringState} />
        <DangerBanner monitoringState={dashboard.monitoringState} threshold={dashboard.threshold} />
      </View>

      <View style={{ padding: 16, backgroundColor: '#ffffff', marginBottom: 8 }}>
        <StatusCard
          title="Gas Reading"
          value={latest ? `${latest.reading} ${latest.unit}` : 'No reading'}
          state={dashboard.monitoringState}
        />
        <StatusCard
          title="Device"
          value={dashboard.device.status}
          state={dashboard.device.status}
        />
        <StatusCard
          title="Last Update"
          value={latest?.receivedAt ? new Date(latest.receivedAt).toLocaleString() : 'Never'}
          state={latest ? 'Online' : 'Unknown'}
        />
        <StatusCard
          title="WiFi"
          value={dashboard.device.wifiConnected ? 'Connected' : 'Disconnected'}
          state={dashboard.device.wifiConnected ? 'Online' : 'Offline'}
        />
      </View>

      <View style={{ padding: 16, backgroundColor: '#ffffff' }}>
        <Text style={{ fontSize: 18, fontWeight: 'bold', color: '#0f172a' }}>Recent Readings</Text>
        {dashboard.readings.length === 0 ? (
          <Text style={{ color: '#64748b', padding: 20 }}>No readings recorded yet.</Text>
        ) : (
          <FlatList
            data={dashboard.readings}
            keyExtractor={(item) => item._id}
            renderItem={({ item }) => (
              <View style={{
                padding: 12,
                backgroundColor: '#f1f5f9',
                marginBottom: 8,
                borderRadius: 8,
              }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                  <Text style={{ fontSize: 16, color: '#0f172a' }}>{item.reading} {item.unit}</Text>
                  <Text style={{ fontSize: 14, color: '#64748b' }}>
                    {new Date(item.recordedAt).toLocaleTimeString()}
                  </Text>
                </View>
              </View>
            )}
            contentContainerStyle={{ padding: 8 }}
          />
        )}
      </View>
    </View>
  );
}