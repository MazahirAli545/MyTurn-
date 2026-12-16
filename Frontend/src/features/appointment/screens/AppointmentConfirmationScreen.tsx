import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Card, Icon, PrimaryButton, ScreenContainer } from '../../../components';
import { useTheme } from '../../../theme';
import type { MainStackParamList } from '../../../navigation/types';

type Props = NativeStackScreenProps<MainStackParamList, 'AppointmentConfirmation'>;

export function AppointmentConfirmationScreen({ navigation, route }: Props): React.JSX.Element {
  const theme = useTheme();
  const c = theme.colors;
  const { token, doctorId } = route.params;

  return (
    <ScreenContainer scroll>
      {/* Success header */}
      <View style={styles.hero}>
        <View style={[styles.badge, { backgroundColor: c.primary, borderRadius: theme.radius.xl }]}>
          <Icon name="check-circle" size={44} color={c.surface} />
        </View>
        <Text style={[styles.title, { color: c.primary }]}>Booking Confirmed</Text>
      </View>

      {/* Token card */}
      <Card>
        <Text style={[styles.tokenLabel, { color: c.muted }]}>YOUR TOKEN NUMBER</Text>
        <View style={styles.tokenWrap}>
          <View style={[styles.tokenCircle, { borderColor: c.primary, backgroundColor: c.surface }]}>
            <Text style={[styles.tokenValue, { color: c.primary }]}>{token}</Text>
          </View>
        </View>
        <Text style={[styles.tokenHint, { color: c.text }]}>
          You&apos;re in the queue. We&apos;ll notify you when your turn is near.
        </Text>
      </Card>

      {/* Status mini-cards */}
      <View style={styles.statsRow}>
        <View style={[styles.statCard, { backgroundColor: c.surface, borderColor: c.border, borderRadius: theme.radius.lg }]}>
          <View style={[styles.statIcon, { backgroundColor: c.accent }]}>
            <Icon name="schedule" size={22} color={c.primary} />
          </View>
          <Text style={[styles.statLabel, { color: c.muted }]}>Estimated Wait</Text>
          <Text style={[styles.statValue, { color: c.text }]}>~12 mins</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: c.surface, borderColor: c.border, borderRadius: theme.radius.lg }]}>
          <View style={[styles.statIcon, { backgroundColor: c.accent }]}>
            <Icon name="groups" size={22} color={c.primary} />
          </View>
          <Text style={[styles.statLabel, { color: c.muted }]}>Ahead of You</Text>
          <Text style={[styles.statValue, { color: c.text }]}>3 People</Text>
        </View>
      </View>

      {/* Actions */}
      <View style={styles.actions}>
        <PrimaryButton
          label="View Live Status"
          icon="arrow-forward"
          onPress={() => navigation.replace('LiveQueue', { token, doctorId })}
        />
        <PrimaryButton label="Back to Home" variant="secondary" onPress={() => navigation.navigate('Tabs')} />
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <Icon name="verified-user" size={16} color={c.primary} />
        <Text style={[styles.footerText, { color: c.primary }]}>Secure booking at St. Mary&apos;s Clinic</Text>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', marginTop: 8, marginBottom: 16 },
  badge: { width: 80, height: 80, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 28, fontWeight: '800', letterSpacing: -0.3, marginTop: 16 },

  tokenLabel: { fontSize: 12, fontWeight: '800', letterSpacing: 1.2, textAlign: 'center' },
  tokenWrap: { alignItems: 'center', marginVertical: 18 },
  tokenCircle: {
    width: 200,
    height: 200,
    borderRadius: 100,
    borderWidth: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tokenValue: { fontSize: 56, fontWeight: '800', letterSpacing: -1 },
  tokenHint: { fontSize: 15, textAlign: 'center', lineHeight: 22, paddingHorizontal: 8 },

  statsRow: { flexDirection: 'row', gap: 12, marginTop: 12 },
  statCard: { flex: 1, borderWidth: 1, padding: 16 },
  statIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
  statLabel: { fontSize: 12, fontWeight: '700' },
  statValue: { fontSize: 18, fontWeight: '800', marginTop: 2 },

  actions: { gap: 12, marginTop: 20 },

  footer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, marginTop: 20 },
  footerText: { fontSize: 12, fontWeight: '700' },
});
