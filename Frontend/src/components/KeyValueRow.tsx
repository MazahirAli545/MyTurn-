import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../theme';

export function KeyValueRow({ label, value }: { label: string; value: string }): React.JSX.Element {
  const theme = useTheme();
  return (
    <View style={styles.row}>
      <Text style={[styles.k, { color: theme.colors.muted }]}>{label}</Text>
      <Text style={[styles.v, { color: theme.colors.text }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, alignItems: 'center' },
  k: { fontSize: 13, fontWeight: '700' },
  v: { fontSize: 15, flexShrink: 1, textAlign: 'right', marginLeft: 12 },
});
