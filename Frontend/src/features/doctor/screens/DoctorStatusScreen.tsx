import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Icon, LoadingOverlay, StatusBanner } from '../../../components';
import { useTheme, type Theme } from '../../../theme';
import { getDoctorStatus } from '../../../api/services/catalog.api';
import { doctorStatusLabel, doctorStatusTone, type Tone } from '../../../utils/status';
import type { MainStackParamList } from '../../../navigation/types';

type Props = NativeStackScreenProps<MainStackParamList, 'DoctorStatus'>;

function toneColor(theme: Theme, tone: Tone): string {
  switch (tone) {
    case 'success':
      return theme.colors.success;
    case 'warning':
      return theme.colors.warning;
    case 'error':
      return theme.colors.error;
    case 'info':
      return theme.colors.information;
    default:
      return theme.colors.muted;
  }
}

function availabilityMessage(availability: string): string {
  switch (availability) {
    case 'active':
      return 'Online and accepting appointments right now.';
    case 'delayed':
      return 'Currently running a little behind schedule.';
    case 'paused':
      return 'Temporarily paused. Please check back shortly.';
    case 'unavailable':
      return 'Not available at the moment.';
    default:
      return 'Live availability status.';
  }
}

export function DoctorStatusScreen({ route }: Props): React.JSX.Element {
  const theme = useTheme();
  const c = theme.colors;
  const query = useQuery({
    queryKey: ['doctorStatus', route.params.doctorId],
    queryFn: () => getDoctorStatus(route.params.doctorId),
  });

  const tone = query.data ? doctorStatusTone(query.data.availability) : 'neutral';
  const accentColor = toneColor(theme, tone);

  return (
    <SafeAreaView edges={['top']} style={[styles.safe, { backgroundColor: c.background }]}>
      {/* Branded top app bar */}
      <View style={[styles.appbar, { backgroundColor: c.background, borderBottomColor: c.border }]}>
        <View style={styles.brand}>
          <Icon name="medical-services" size={26} color={c.primary} />
          <Text style={[styles.brandText, { color: c.primary }]}>MyTurn</Text>
        </View>
        <Icon name="notifications" size={24} color={c.muted} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={[styles.title, { color: c.text }]}>Doctor Status</Text>

        {query.isLoading ? <LoadingOverlay label="Loading status" /> : null}
        {query.isError ? <StatusBanner tone="error" message="Could not load status." /> : null}

        {query.data ? (
          <View
            style={[
              styles.card,
              { backgroundColor: c.surface, borderColor: c.border, borderRadius: theme.radius.xl },
            ]}
          >
            {/* Avatar with live status dot */}
            <View style={styles.avatarWrap}>
              <View style={[styles.avatar, { backgroundColor: c.accent, borderColor: c.surface }]}>
                <Icon name="person" size={72} color={c.primary} />
              </View>
              <View style={[styles.statusDot, { backgroundColor: accentColor, borderColor: c.surface }]} />
            </View>

            {/* Availability badge */}
            <View style={[styles.badge, { backgroundColor: c.accent, borderRadius: theme.radius.full }]}>
              <Icon name="event-available" size={20} color={accentColor} />
              <Text style={[styles.badgeText, { color: accentColor }]}>
                {doctorStatusLabel(query.data.availability)}
              </Text>
            </View>

            <Text style={[styles.message, { color: c.muted }]}>
              {availabilityMessage(query.data.availability)}
            </Text>

            {/* Info block */}
            <View style={[styles.infoBox, { backgroundColor: c.background, borderColor: c.border, borderRadius: theme.radius.lg }]}>
              <View style={styles.infoRow}>
                <Icon name="sync" size={20} color={c.primary} />
                <Text style={[styles.infoText, { color: c.text }]}>Availability updates in real time</Text>
              </View>
              <View style={[styles.infoDivider, { borderTopColor: c.border }]} />
              <View style={styles.infoRow}>
                <Icon name="notifications-active" size={20} color={c.primary} />
                <Text style={[styles.infoText, { color: c.text }]}>You'll be alerted when it's your turn</Text>
              </View>
            </View>
          </View>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  appbar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 56,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
  },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  brandText: { fontSize: 22, fontWeight: '800', letterSpacing: -0.2 },

  scroll: { padding: 20, paddingBottom: 32 },
  title: { fontSize: 26, fontWeight: '800', letterSpacing: -0.3, marginBottom: 16, textAlign: 'center' },

  card: { borderWidth: 1, padding: 24, alignItems: 'center' },
  avatarWrap: { marginBottom: 20 },
  avatar: {
    width: 132,
    height: 132,
    borderRadius: 66,
    borderWidth: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusDot: {
    position: 'absolute',
    bottom: 6,
    right: 6,
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 4,
  },

  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 10,
    paddingHorizontal: 18,
    marginBottom: 12,
  },
  badgeText: { fontSize: 15, fontWeight: '800', letterSpacing: 0.2 },

  message: { fontSize: 14, lineHeight: 20, textAlign: 'center', marginBottom: 20, fontWeight: '500' },

  infoBox: { alignSelf: 'stretch', borderWidth: 1, padding: 16 },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 6 },
  infoText: { flex: 1, fontSize: 14, fontWeight: '600' },
  infoDivider: { borderTopWidth: 1, marginVertical: 6 },
});
