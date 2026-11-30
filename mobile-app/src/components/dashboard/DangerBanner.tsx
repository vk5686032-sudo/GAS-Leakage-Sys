import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface DangerBannerProps {
  monitoringState: string;
  threshold: number;
}

export default function DangerBanner({ monitoringState, threshold }: DangerBannerProps) {
  if (monitoringState !== 'DANGER') return null;

  return (
    <View style={styles.banner}>
      <Text style={styles.title}>GAS LEAK DETECTED</Text>
      <Text style={styles.text}>
        Reading crossed the danger threshold ({threshold}). Evacuate and check the area.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    marginTop: 12,
    padding: 16,
    borderRadius: 12,
    backgroundColor: '#fee2e2',
    borderWidth: 1,
    borderColor: '#dc2626',
  },
  title: { fontSize: 16, fontWeight: 'bold', color: '#dc2626', marginBottom: 4 },
  text: { fontSize: 13, color: '#7f1d1d' },
});
