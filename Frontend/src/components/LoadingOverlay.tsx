import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../theme';

// Phase 5 Loader: brief, bounded waits. Paired with text for accessibility.
export function LoadingOverlay({ label }: { label?: string }): React.JSX.Element {
  const theme = useTheme();
  return (
    <View accessibilityRole="progressbar" style={styles.wrap}>
      <ActivityIndicator color={theme.colors.primary} />
      {label ? <Text style={[styles.label, { color: theme.colors.muted }]}>{label}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', justifyContent: 'center', padding: 24 },
  label: { marginTop: 8, fontSize: 13 },
});
