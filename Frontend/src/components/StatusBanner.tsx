import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../theme';

type Tone = 'info' | 'success' | 'warning' | 'error';

interface Props {
  message: string;
  tone?: Tone;
}

// Phase 5 Banner: non-blocking status (reconnecting/offline/error/success).
export function StatusBanner({ message, tone = 'info' }: Props): React.JSX.Element {
  const theme = useTheme();
  const color =
    tone === 'success'
      ? theme.colors.success
      : tone === 'warning'
        ? theme.colors.warning
        : tone === 'error'
          ? theme.colors.error
          : theme.colors.information;
  return (
    <View
      accessibilityRole="alert"
      style={[styles.banner, { borderColor: color, borderRadius: theme.radius.md, backgroundColor: theme.colors.surface }]}
    >
      <Text style={[styles.text, { color }]}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: { borderWidth: 1, paddingVertical: 12, paddingHorizontal: 14, marginVertical: 6 },
  text: { fontSize: 14, fontWeight: '700' },
});
