import React from 'react';
import { StyleSheet, Text, TextInput, View, type KeyboardTypeOptions } from 'react-native';
import { useTheme } from '../theme';

interface Props {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  error?: string | null;
  keyboardType?: KeyboardTypeOptions;
  autoFocus?: boolean;
  maxLength?: number;
}

// Phase 5 Text Field: label + input + inline error; never dead-ends.
export function TextField(props: Props): React.JSX.Element {
  const theme = useTheme();
  const hasError = Boolean(props.error);
  return (
    <View style={styles.wrap}>
      <Text style={[styles.label, { color: theme.colors.muted }]}>{props.label}</Text>
      <TextInput
        value={props.value}
        onChangeText={props.onChangeText}
        placeholder={props.placeholder}
        placeholderTextColor={theme.colors.muted}
        keyboardType={props.keyboardType}
        autoFocus={props.autoFocus}
        maxLength={props.maxLength}
        accessibilityLabel={props.label}
        style={[
          styles.input,
          {
            color: theme.colors.text,
            backgroundColor: theme.colors.surface,
            borderColor: hasError ? theme.colors.error : theme.colors.border,
            borderRadius: theme.radius.md,
          },
        ]}
      />
      {hasError ? <Text style={[styles.error, { color: theme.colors.error }]}>{props.error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginBottom: 16 },
  label: { fontSize: 13, fontWeight: '700', marginBottom: 6 },
  input: { minHeight: 48, borderWidth: 1, paddingHorizontal: 13, fontSize: 15 },
  error: { fontSize: 13, marginTop: 6 },
});
