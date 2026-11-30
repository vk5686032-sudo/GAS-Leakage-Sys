import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface StatusCardProps {
  title: string;
  value: string;
  state?: string;
}

export default function StatusCard({ title, value, state }: StatusCardProps) {
  return (
    <View style={styles.row}>
      <Text style={styles.title}>{title}</Text>
      <View style={styles.right}>
        <Text style={styles.value}>{value}</Text>
        {state ? <Text style={styles.state}>{state}</Text> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  title: { fontSize: 14, color: '#64748b' },
  right: { alignItems: 'flex-end' },
  value: { fontSize: 15, fontWeight: '600', color: '#0f172a' },
  state: { fontSize: 11, color: '#0891b2' },
});
