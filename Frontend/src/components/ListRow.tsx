import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../theme';

interface Props {
  title: string;
  subtitle?: string;
  trailing?: React.ReactNode;
  onPress?: () => void;
}

export function ListRow({ title, subtitle, trailing, onPress }: Props): React.JSX.Element {
  const theme = useTheme();
  const content = (
    <View
      style={[
        styles.row,
        { backgroundColor: theme.colors.surface, borderColor: theme.colors.border, borderRadius: theme.radius.md },
      ]}
    >
      <View style={styles.textWrap}>
        <Text style={[styles.title, { color: theme.colors.text }]}>{title}</Text>
        {subtitle ? <Text style={[styles.sub, { color: theme.colors.muted }]}>{subtitle}</Text> : null}
      </View>
      {trailing}
    </View>
  );
  if (onPress) {
    return (
      <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [{ opacity: pressed ? 0.9 : 1 }]}>
        {content}
      </Pressable>
    );
  }
  return content;
}

const styles = StyleSheet.create({
  row: { borderWidth: 1, padding: 14, marginVertical: 5, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  textWrap: { flex: 1, marginRight: 10 },
  title: { fontSize: 16, fontWeight: '700' },
  sub: { fontSize: 13, marginTop: 3 },
});
