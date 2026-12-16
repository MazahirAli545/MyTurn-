import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../theme';

interface Props {
  children: React.ReactNode;
  scroll?: boolean;
  center?: boolean;
}

// Themed page wrapper: safe area, background, consistent padding (Phase 3 tokens).
export function ScreenContainer({ children, scroll, center }: Props): React.JSX.Element {
  const theme = useTheme();
  const inner = (
    <View
      style={[
        styles.inner,
        { padding: theme.spacing.s5 },
        center ? styles.center : null,
      ]}
    >
      {children}
    </View>
  );
  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.colors.background }]}>
      {scroll ? <ScrollView contentContainerStyle={styles.grow}>{inner}</ScrollView> : inner}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  grow: { flexGrow: 1 },
  inner: { flex: 1 },
  center: { justifyContent: 'center' },
});
