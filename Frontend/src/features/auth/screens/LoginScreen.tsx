import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Card, Icon, PrimaryButton, StatusBanner, TextField } from '../../../components';
import { useTheme } from '../../../theme';
import { useAuth } from '../hooks/useAuth';
import type { AuthStackParamList } from '../../../navigation';

type Props = NativeStackScreenProps<AuthStackParamList, 'Login'>;

export function LoginScreen({ navigation }: Props): React.JSX.Element {
  const theme = useTheme();
  const c = theme.colors;
  const { loading, error, sendCode } = useAuth();
  const [phone, setPhone] = useState('');
  const [fieldError, setFieldError] = useState<string | null>(null);

  async function onSubmit(): Promise<void> {
    if (!/^\+[1-9]\d{6,14}$/.test(phone)) {
      setFieldError('Enter a valid phone in international format (e.g. +9715...).');
      return;
    }
    setFieldError(null);
    const ok = await sendCode({ phone });
    if (ok) {
      navigation.navigate('OtpVerification', { phone, destination: phone });
    }
  }

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: c.background }]}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        {/* Brand mark */}
        <View style={styles.brandWrap}>
          <View style={[styles.brandBadge, { backgroundColor: c.primary, borderRadius: theme.radius.lg }]}>
            <Icon name="medical-services" size={34} color={c.surface} />
          </View>
          <Text style={[styles.brandText, { color: c.primary }]}>MyTurn</Text>
        </View>

        <Card>
          <Text style={[styles.title, { color: c.text }]}>Welcome Back</Text>
          <Text style={[styles.sub, { color: c.muted }]}>
            Enter your phone number to receive a secure login code via SMS.
          </Text>

          {error ? <StatusBanner tone="error" message={error} /> : null}

          <View style={styles.field}>
            <TextField
              label="Phone Number"
              value={phone}
              onChangeText={setPhone}
              placeholder="+1 (555) 000-0000"
              keyboardType="phone-pad"
              error={fieldError}
            />
          </View>

          <PrimaryButton label="Send Code" icon="arrow-forward" onPress={onSubmit} loading={loading} />

          <View style={[styles.divider, { backgroundColor: c.border }]} />

          <View style={styles.secureRow}>
            <Icon name="shield" size={22} color={c.primary} />
            <View style={styles.flex}>
              <Text style={[styles.secureTitle, { color: c.text }]}>Secure &amp; Encrypted</Text>
              <Text style={[styles.secureBody, { color: c.muted }]}>
                Your privacy is our priority. We use industry-standard encryption to keep your data safe.
              </Text>
            </View>
          </View>
        </Card>

        <View style={styles.footer}>
          <Text style={[styles.footerLink, { color: c.primary }]}>Support</Text>
          <Text style={[styles.footerLink, { color: c.muted }]}>Privacy Policy</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { padding: 20, paddingTop: 40, flexGrow: 1, justifyContent: 'center' },
  flex: { flex: 1 },

  brandWrap: { alignItems: 'center', marginBottom: 28 },
  brandBadge: { width: 72, height: 72, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  brandText: { fontSize: 20, fontWeight: '800', letterSpacing: -0.2 },

  title: { fontSize: 30, fontWeight: '800', letterSpacing: -0.4, marginBottom: 8 },
  sub: { fontSize: 16, lineHeight: 23, marginBottom: 20 },
  field: { marginTop: 4 },

  divider: { height: 1, marginVertical: 20 },
  secureRow: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  secureTitle: { fontSize: 16, fontWeight: '800', marginBottom: 4 },
  secureBody: { fontSize: 14, lineHeight: 20 },

  footer: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 20, paddingHorizontal: 4 },
  footerLink: { fontSize: 15, fontWeight: '700' },
});
