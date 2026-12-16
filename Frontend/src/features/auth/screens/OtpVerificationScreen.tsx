import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Icon, PrimaryButton, StatusBanner, TextField } from '../../../components';
import { useTheme } from '../../../theme';
import { useAuth } from '../hooks/useAuth';
import type { AuthStackParamList } from '../../../navigation';

type Props = NativeStackScreenProps<AuthStackParamList, 'OtpVerification'>;

export function OtpVerificationScreen({ route }: Props): React.JSX.Element {
  const theme = useTheme();
  const c = theme.colors;
  const { phone, email, destination } = route.params;
  const { loading, error, sendCode, confirmCode } = useAuth();
  const [code, setCode] = useState('');
  const [fieldError, setFieldError] = useState<string | null>(null);

  async function onVerify(): Promise<void> {
    if (code.length !== 6) {
      setFieldError('Enter the 6-digit code.');
      return;
    }
    setFieldError(null);
    // On success the session becomes authenticated and RootNavigator shows Main.
    await confirmCode({ phone, email }, code);
  }

  return (
    <SafeAreaView edges={['top']} style={[styles.safe, { backgroundColor: c.background }]}>
      {/* Branded top bar */}
      <View style={[styles.header, { borderBottomColor: c.border }]}>
        <Icon name="lock" size={22} color={c.primary} />
        <Text style={[styles.brandText, { color: c.primary }]}>MyTurn</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={[styles.iconCircle, { backgroundColor: c.accent }]}>
          <Icon name="verified-user" size={40} color={c.primary} />
        </View>

        <Text style={[styles.title, { color: c.text }]}>Verify Identity</Text>
        <Text style={[styles.sub, { color: c.muted }]}>We've sent a 6-digit verification code to</Text>
        <Text style={[styles.dest, { color: c.text }]}>{destination}</Text>

        {error ? <StatusBanner tone="error" message={error} /> : null}

        <View style={styles.field}>
          <TextField
            label="6-digit code"
            value={code}
            onChangeText={setCode}
            keyboardType="number-pad"
            maxLength={6}
            error={fieldError}
            autoFocus
          />
        </View>

        <PrimaryButton label="Verify" icon="arrow-forward" onPress={onVerify} loading={loading} />

        <View style={styles.resendWrap}>
          <Text style={[styles.resendPrompt, { color: c.muted }]}>Didn't receive the code?</Text>
          <Text
            accessibilityRole="button"
            onPress={() => sendCode({ phone, email })}
            style={[styles.resend, { color: c.primary }]}
          >
            Resend Code
          </Text>
        </View>

        <View style={[styles.divider, { backgroundColor: c.border }]} />

        <View style={styles.supportRow}>
          <Icon name="headset-mic" size={18} color={c.muted} />
          <Text style={[styles.supportText, { color: c.muted }]}>Contact Support</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 56,
    borderBottomWidth: 1,
  },
  brandText: { fontSize: 18, fontWeight: '800', letterSpacing: -0.2 },

  scroll: { padding: 24, paddingTop: 40, alignItems: 'stretch' },
  iconCircle: {
    width: 88,
    height: 88,
    borderRadius: 44,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginBottom: 24,
  },
  title: { fontSize: 30, fontWeight: '800', letterSpacing: -0.4, textAlign: 'center' },
  sub: { fontSize: 16, lineHeight: 22, textAlign: 'center', marginTop: 10 },
  dest: { fontSize: 16, fontWeight: '800', textAlign: 'center', marginTop: 2, marginBottom: 24 },

  field: { marginTop: 4 },

  resendWrap: { alignItems: 'center', marginTop: 28 },
  resendPrompt: { fontSize: 15 },
  resend: { fontSize: 16, fontWeight: '800', marginTop: 8 },

  divider: { height: 1, marginVertical: 24 },
  supportRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  supportText: { fontSize: 15, fontWeight: '600' },
});
