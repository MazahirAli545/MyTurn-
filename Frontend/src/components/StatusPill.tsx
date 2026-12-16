import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../theme';

export type PillTone = 'neutral' | 'success' | 'warning' | 'error' | 'info';

export function StatusPill({ label, tone = 'neutral' }: { label: string; tone?: PillTone }): React.JSX.Element {
  const theme = useTheme();
  const color =
    tone === 'success'
      ? theme.colors.success
      : tone === 'warning'
        ? theme.colors.warning
        : tone === 'error'
          ? theme.colors.error
          : tone === 'info'
            ? theme.colors.information
            : theme.colors.muted;
  return (
    <View style={[styles.pill, { borderColor: color, borderRadius: theme.radius.full }]}>
      <Text style={[styles.text, { color }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: { borderWidth: 1, paddingVertical: 4, paddingHorizontal: 10, alignSelf: 'flex-start' },
  text: { fontSize: 12, fontWeight: '800' },
});
