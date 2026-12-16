import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../theme';
import { Icon, type IconName } from './Icon';

interface Props {
  label: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  variant?: 'primary' | 'secondary';
  icon?: IconName;
}

// Phase 5 Button: one primary action per screen; 44pt target; loading state.
export function PrimaryButton({
  label,
  onPress,
  loading,
  disabled,
  variant = 'primary',
  icon,
}: Props): React.JSX.Element {
  const theme = useTheme();
  const isSecondary = variant === 'secondary';
  const blocked = disabled || loading;
  const contentColor = isSecondary ? theme.colors.primary : theme.colors.surface;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: blocked, busy: loading }}
      disabled={blocked}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: isSecondary ? theme.colors.surface : theme.colors.primary,
          borderColor: isSecondary ? theme.colors.border : theme.colors.primary,
          borderRadius: theme.radius.md,
          opacity: blocked ? 0.6 : pressed ? 0.9 : 1,
        },
      ]}
    >
      {loading ? (
        <ActivityIndicator color={contentColor} />
      ) : (
        <View style={styles.content}>
          <Text style={[styles.label, { color: contentColor }]}>{label}</Text>
          {icon ? <Icon name={icon} size={20} color={contentColor} /> : null}
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { minHeight: 48, borderWidth: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 18 },
  content: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  label: { fontSize: 15, fontWeight: '800', letterSpacing: 0.1 },
});
