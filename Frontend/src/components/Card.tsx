import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '../theme';

export function Card({ children }: { children: React.ReactNode }): React.JSX.Element {
  const theme = useTheme();
  return (
    <View
      style={[
        styles.card,
        { backgroundColor: theme.colors.surface, borderColor: theme.colors.border, borderRadius: theme.radius.lg },
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({ card: { borderWidth: 1, padding: 16, marginVertical: 6 } });
