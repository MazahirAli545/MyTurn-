import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Icon, PrimaryButton, type IconName } from '../../../components';
import { useTheme } from '../../../theme';
import type { AuthStackParamList } from '../../../navigation';

type Props = NativeStackScreenProps<AuthStackParamList, 'Onboarding'>;

const FEATURES: { icon: IconName; label: string }[] = [
  { icon: 'schedule', label: 'Real-time Updates' },
  { icon: 'notifications-active', label: 'Smart Alerts' },
  { icon: 'place', label: 'Travel Sync' },
];

export function OnboardingScreen({ navigation }: Props): React.JSX.Element {
  const theme = useTheme();
  const c = theme.colors;

  return (
    <SafeAreaView edges={['top']} style={[styles.safe, { backgroundColor: c.background }]}>
      {/* Branded top app bar */}
      <View style={[styles.header, { borderBottomColor: c.border, backgroundColor: c.background }]}>
        <View style={styles.brand}>
          <View style={[styles.brandBadge, { backgroundColor: c.primary }]}>
            <Icon name="person" size={18} color={c.surface} />
          </View>
          <Text style={[styles.brandText, { color: c.primary }]}>MyTurn</Text>
        </View>
        <Icon name="notifications" size={24} color={c.muted} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Hero preview card */}
        <View style={[styles.hero, { backgroundColor: c.accent, borderRadius: theme.radius.xl }]}>
          <View style={[styles.previewChip, { backgroundColor: c.surface, borderColor: c.border }]}>
            <Icon name="verified-user" size={16} color={c.secondary} />
            <Text style={[styles.previewChipText, { color: c.text }]}>Confirmed Check-in</Text>
          </View>

          <View style={[styles.previewCard, { backgroundColor: c.surface, borderColor: c.border, borderRadius: theme.radius.lg }]}>
            <View style={styles.previewRow}>
              <View style={[styles.previewIcon, { backgroundColor: c.accent }]}>
                <Icon name="timer" size={22} color={c.primary} />
              </View>
              <View style={styles.flex}>
                <Text style={[styles.previewTitle, { color: c.text }]}>Queue Position</Text>
                <Text style={[styles.previewSub, { color: c.muted }]}>Estimated: 4 mins</Text>
              </View>
              <View style={[styles.activePill, { backgroundColor: c.accent }]}>
                <Text style={[styles.activePillText, { color: c.primary }]}>Active</Text>
              </View>
            </View>
            <View style={[styles.track, { backgroundColor: c.border }]}>
              <View style={[styles.trackFill, { backgroundColor: c.primary }]} />
            </View>
          </View>

          <View style={[styles.previewChip, styles.previewChipBottom, { backgroundColor: c.surface, borderColor: c.border }]}>
            <Icon name="location-on" size={16} color={c.error} />
            <Text style={[styles.previewChipText, { color: c.text }]}>Arrival: 10:15 AM</Text>
          </View>
        </View>

        {/* Welcome eyebrow */}
        <View style={styles.eyebrowWrap}>
          <View style={[styles.eyebrow, { backgroundColor: c.accent }]}>
            <Text style={[styles.eyebrowText, { color: c.primary }]}>WELCOME TO MYTURN</Text>
          </View>
        </View>

        {/* Headline */}
        <Text style={[styles.title, { color: c.text }]}>
          Arrive at the right time. <Text style={{ color: c.primary }}>Avoid the wait.</Text>
        </Text>
        <Text style={[styles.body, { color: c.muted }]}>
          MyTurn connects you directly with your clinic's live queue. We notify you exactly when to
          leave home, ensuring your healthcare journey is as seamless as your schedule.
        </Text>

        {/* Value chips */}
        <View style={styles.chips}>
          {FEATURES.map((f) => (
            <View
              key={f.label}
              style={[styles.chip, { backgroundColor: c.surface, borderColor: c.border, borderRadius: theme.radius.md }]}
            >
              <Icon name={f.icon} size={20} color={c.primary} />
              <Text style={[styles.chipText, { color: c.muted }]}>{f.label}</Text>
            </View>
          ))}
        </View>

        {/* Actions */}
        <View style={styles.actions}>
          <PrimaryButton label="Get Started" icon="arrow-forward" onPress={() => navigation.replace('Login')} />
          <View style={styles.secondaryBtn}>
            <PrimaryButton label="How it works" variant="secondary" onPress={() => navigation.replace('Login')} />
          </View>
        </View>

        <View style={styles.trustRow}>
          <Icon name="verified" size={18} color={c.secondary} />
          <Text style={[styles.trustText, { color: c.muted }]}>Trusted by over 500+ clinics nationwide.</Text>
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
    justifyContent: 'space-between',
    height: 56,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
  },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  brandBadge: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  brandText: { fontSize: 22, fontWeight: '800', letterSpacing: -0.2 },
  scroll: { padding: 20, paddingBottom: 32 },
  flex: { flex: 1 },

  hero: { padding: 20, marginBottom: 20 },
  previewChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    alignSelf: 'flex-end',
    borderWidth: 1,
    borderRadius: 12,
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginBottom: 12,
  },
  previewChipBottom: { alignSelf: 'flex-start', marginTop: 12, marginBottom: 0 },
  previewChipText: { fontSize: 13, fontWeight: '700' },
  previewCard: { borderWidth: 1, padding: 14 },
  previewRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12 },
  previewIcon: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  previewTitle: { fontSize: 15, fontWeight: '800' },
  previewSub: { fontSize: 13, marginTop: 2 },
  activePill: { paddingVertical: 5, paddingHorizontal: 12, borderRadius: 999 },
  activePillText: { fontSize: 12, fontWeight: '800' },
  track: { height: 8, borderRadius: 4, overflow: 'hidden' },
  trackFill: { height: '100%', width: '75%', borderRadius: 4 },

  eyebrowWrap: { alignItems: 'center', marginBottom: 14 },
  eyebrow: { paddingVertical: 8, paddingHorizontal: 16, borderRadius: 999 },
  eyebrowText: { fontSize: 12, fontWeight: '800', letterSpacing: 1 },

  title: { fontSize: 32, fontWeight: '800', letterSpacing: -0.5, textAlign: 'center', lineHeight: 38 },
  body: { fontSize: 16, lineHeight: 24, textAlign: 'center', marginTop: 14 },

  chips: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 10, marginTop: 22 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 8, borderWidth: 1, paddingVertical: 10, paddingHorizontal: 14 },
  chipText: { fontSize: 13, fontWeight: '700' },

  actions: { marginTop: 28, gap: 12 },
  secondaryBtn: {},
  trustRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 18 },
  trustText: { fontSize: 14 },
});
