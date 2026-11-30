import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface GasGaugeProps {
  reading: { value: number; unit: string } | null;
  monitoringState: string;
}

// Raw ADC reading is shown as-is; no calibration to ppm/% (see SAFETY_AND_LIMITATIONS).
export default function GasGauge({ reading, monitoringState }: GasGaugeProps) {
  const color =
    monitoringState === 'DANGER'
      ? '#dc2626'
      : monitoringState === 'SAFE'
      ? '#10b981'
      : '#64748b';

  return (
    <View style={[styles.card, { borderColor: color }]}>
      <Text style={styles.label}>Current Reading</Text>
      <Text style={[styles.value, { color }]}>
        {reading ? `${reading.value} ${reading.unit}` : '--'}
      </Text>
      <Text style={[styles.state, { color }]}>{monitoringState}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 24,
    borderRadius: 12,
    borderWidth: 2,
    backgroundColor: '#ffffff',
    alignItems: 'center',
  },
  label: { fontSize: 14, color: '#64748b', marginBottom: 8 },
  value: { fontSize: 36, fontWeight: 'bold' },
  state: { fontSize: 14, fontWeight: '600', marginTop: 8 },
});
