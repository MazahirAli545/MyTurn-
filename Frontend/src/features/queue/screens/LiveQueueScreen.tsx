import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import {
  Card,
  EmptyState,
  Icon,
  LoadingOverlay,
  ScreenContainer,
  StatusBanner,
  StatusPill,
  type IconName,
} from '../../../components';
import { useTheme } from '../../../theme';
import { useConnectionStatus } from '../../../hooks';
import {
  connectionBanner,
  doctorStatusLabel,
  doctorStatusTone,
  formatEta,
  queueStatusLabel,
  queueStatusTone,
} from '../../../utils/status';
import { updateArrival } from '../../../api/services/queue.api';
import { useMyQueue } from '../hooks/useMyQueue';
import { useLiveQueue } from '../hooks/useLiveQueue';
import type { MainStackParamList } from '../../../navigation/types';

const WHILE_YOU_WAIT: { icon: IconName; title: string; subtitle: string }[] = [
  { icon: 'description', title: 'Pre-visit form', subtitle: 'Save 5 mins by filling this now' },
  { icon: 'wifi', title: 'Clinic Wi-Fi', subtitle: 'Connect: SJMC_Guest_Public' },
];

export function LiveQueueScreen(): React.JSX.Element {
  const theme = useTheme();
  const c = theme.colors;
  const navigation = useNavigation<NativeStackNavigationProp<MainStackParamList>>();
  const route = useRoute<RouteProp<MainStackParamList, 'LiveQueue'>>();
  const queryClient = useQueryClient();
  const query = useMyQueue(route.params);
  const snapshot = query.data;

  // Live subscription: refetches the authoritative snapshot on queue events.
  useLiveQueue(snapshot?.doctorId ?? null);
  const connection = useConnectionStatus();
  const banner = connectionBanner(connection);

  const arrival = useMutation({
    mutationFn: () => updateArrival('arrived'),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['myQueue'] }),
  });

  if (query.isLoading) {
    return (
      <ScreenContainer center>
        <LoadingOverlay label="Loading live queue" />
      </ScreenContainer>
    );
  }

  if (query.isSuccess && !snapshot) {
    return (
      <ScreenContainer center>
        <EmptyState
          title="No active queue"
          subtitle="Browse hospitals and book or check in to see your live status."
          actionLabel="Browse hospitals"
          onAction={() => navigation.navigate('HospitalSelection')}
        />
      </ScreenContainer>
    );
  }

  const called = snapshot?.status === 'called';
  const arrived = snapshot?.arrivalState === 'arrived';

  return (
    <ScreenContainer scroll>
      {banner ? <StatusBanner tone={banner.tone} message={banner.message} /> : null}
      {query.isError ? (
        <StatusBanner tone="error" message="Could not reach the queue. Showing last known status." />
      ) : null}

      {snapshot ? (
        <View style={styles.stack}>
          {called ? <StatusBanner tone="success" message="It's your turn - head in now." /> : null}

          {/* Live token hero */}
          <Card>
            <View style={[styles.heroHeader, { borderBottomColor: c.border }]}>
              <View style={styles.rowCenter}>
                <View style={[styles.liveDot, { backgroundColor: c.primary }]} />
                <Text style={[styles.eyebrow, { color: c.primary }]}>LIVE</Text>
              </View>
              <StatusPill label={queueStatusLabel(snapshot.status)} tone={queueStatusTone(snapshot.status)} />
            </View>

            <View style={styles.tokenWrap}>
              <View style={[styles.tokenCircle, { borderColor: called ? c.success : c.primary, backgroundColor: c.surface }]}>
                <Text style={[styles.tokenLabel, { color: c.muted }]}>YOUR TOKEN</Text>
                <Text style={[styles.tokenValue, { color: called ? c.success : c.primary }]}>
                  {snapshot.yourToken}
                </Text>
              </View>
            </View>

            <View style={styles.statusLine}>
              <Icon name="hourglass-top" size={20} color={c.primary} />
              <Text style={[styles.statusLineText, { color: c.text }]}>
                Queue <Text style={{ color: c.primary }}>{queueStatusLabel(snapshot.status)}</Text>
              </Text>
            </View>

            <View style={styles.statsRow}>
              <View style={[styles.statBox, { backgroundColor: c.accent, borderColor: c.border }]}>
                <Text style={[styles.statLabel, { color: c.muted }]}>Now serving</Text>
                <Text style={[styles.statValue, { color: c.primary }]}>{snapshot.currentToken ?? '-'}</Text>
              </View>
              <View style={[styles.statBox, { backgroundColor: c.accent, borderColor: c.border }]}>
                <Text style={[styles.statLabel, { color: c.muted }]}>People ahead</Text>
                <Text style={[styles.statValue, { color: c.primary }]}>{snapshot.patientsAhead}</Text>
              </View>
            </View>

            <View style={[styles.etaBar, { backgroundColor: c.primary, borderRadius: theme.radius.md }]}>
              <Icon name="schedule" size={26} color={c.surface} />
              <View style={styles.flex}>
                <Text style={[styles.etaLabel, { color: c.surface }]}>Estimated wait time</Text>
                <Text style={[styles.etaValue, { color: c.surface }]}>{formatEta(snapshot.etaSeconds)}</Text>
              </View>
            </View>
          </Card>

          {/* "I've arrived" primary action card */}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={arrived ? "You're here" : "I've arrived"}
            accessibilityState={{ disabled: arrived, busy: arrival.isPending }}
            disabled={arrived || arrival.isPending}
            onPress={() => arrival.mutate()}
            style={({ pressed }) => [
              styles.arrivalCard,
              {
                backgroundColor: arrived ? c.success : c.primary,
                borderRadius: theme.radius.lg,
                opacity: pressed ? 0.92 : 1,
              },
            ]}
          >
            <Icon name={arrived ? 'check-circle' : 'location-on'} size={44} color={c.surface} />
            <Text style={[styles.arrivalTitle, { color: c.surface }]}>
              {arrived ? 'Arrived' : "I've arrived"}
            </Text>
            <Text style={[styles.arrivalSub, { color: c.surface }]}>
              {arrived ? 'Front desk has been notified' : 'Tap once at the clinic'}
            </Text>
          </Pressable>

          {/* Quick actions */}
          <View style={styles.actionsRow}>
            <QuickAction
              icon="info"
              label="Queue details"
              onPress={() => navigation.navigate('QueueDetails', { queueId: snapshot.queueId })}
            />
            <QuickAction
              icon="monitor-heart"
              label="Doctor status"
              onPress={() => navigation.navigate('DoctorStatus', { doctorId: snapshot.doctorId })}
            />
          </View>

          {/* Practitioner */}
          <Card>
            <View style={styles.rowBetween}>
              <View style={styles.rowCenter}>
                <View style={[styles.avatar, { backgroundColor: c.accent }]}>
                  <Icon name="person" size={28} color={c.primary} />
                </View>
                <View style={styles.docText}>
                  <Text style={[styles.docName, { color: c.text }]}>Dr. Sarah Jenkins</Text>
                  <Text style={[styles.docSpecialty, { color: c.muted }]}>General Practitioner</Text>
                </View>
              </View>
              <StatusPill label={doctorStatusLabel(snapshot.doctorStatus)} tone={doctorStatusTone(snapshot.doctorStatus)} />
            </View>
            <View style={[styles.docMeta, { borderTopColor: c.border }]}>
              <View style={styles.rowCenter}>
                <Icon name="star" size={16} color={c.warning} />
                <Text style={[styles.docMetaText, { color: c.text }]}>4.9</Text>
              </View>
              <Text style={[styles.docMetaText, { color: c.muted }]}>Avg appointment: 12 min</Text>
            </View>
          </Card>

          {/* While you wait */}
          <Card>
            <Text style={[styles.sectionTitle, { color: c.text }]}>While you wait</Text>
            {WHILE_YOU_WAIT.map((item, i) => (
              <View
                key={item.title}
                style={[
                  styles.waitRow,
                  { backgroundColor: c.accent, borderRadius: theme.radius.md, marginTop: i === 0 ? 0 : 10 },
                ]}
              >
                <Icon name={item.icon} size={26} color={c.primary} />
                <View style={styles.flex}>
                  <Text style={[styles.waitTitle, { color: c.text }]}>{item.title}</Text>
                  <Text style={[styles.waitSub, { color: c.muted }]}>{item.subtitle}</Text>
                </View>
              </View>
            ))}
          </Card>
        </View>
      ) : null}
    </ScreenContainer>
  );
}

function QuickAction({
  icon,
  label,
  onPress,
}: {
  icon: IconName;
  label: string;
  onPress: () => void;
}): React.JSX.Element {
  const theme = useTheme();
  const c = theme.colors;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [
        styles.actionTile,
        { backgroundColor: c.surface, borderColor: c.border, borderRadius: theme.radius.lg, opacity: pressed ? 0.85 : 1 },
      ]}
    >
      <View style={[styles.actionIcon, { backgroundColor: c.accent }]}>
        <Icon name={icon} size={22} color={c.primary} />
      </View>
      <Text style={[styles.actionLabel, { color: c.text }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  stack: { gap: 12 },
  flex: { flex: 1 },
  rowCenter: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },

  heroHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  liveDot: { width: 10, height: 10, borderRadius: 5 },
  eyebrow: { fontSize: 12, fontWeight: '800', letterSpacing: 1 },

  tokenWrap: { alignItems: 'center', marginVertical: 18 },
  tokenCircle: {
    width: 180,
    height: 180,
    borderRadius: 90,
    borderWidth: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tokenLabel: { fontSize: 12, fontWeight: '700', letterSpacing: 1, marginBottom: 2 },
  tokenValue: { fontSize: 50, fontWeight: '800', letterSpacing: -1 },

  statusLine: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginBottom: 16 },
  statusLineText: { fontSize: 18, fontWeight: '800' },

  statsRow: { flexDirection: 'row', gap: 12, marginBottom: 12 },
  statBox: { flex: 1, borderWidth: 1, borderRadius: 12, padding: 14 },
  statLabel: { fontSize: 12, fontWeight: '700', marginBottom: 6 },
  statValue: { fontSize: 22, fontWeight: '800' },

  etaBar: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16 },
  etaLabel: { fontSize: 12, fontWeight: '700', opacity: 0.9 },
  etaValue: { fontSize: 22, fontWeight: '800', marginTop: 2 },

  arrivalCard: { alignItems: 'center', justifyContent: 'center', paddingVertical: 24, gap: 6, marginVertical: 6 },
  arrivalTitle: { fontSize: 20, fontWeight: '800' },
  arrivalSub: { fontSize: 13, fontWeight: '600', opacity: 0.9 },

  actionsRow: { flexDirection: 'row', gap: 12 },
  actionTile: { flex: 1, borderWidth: 1, padding: 16, gap: 10, minHeight: 96, justifyContent: 'center' },
  actionIcon: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  actionLabel: { fontSize: 15, fontWeight: '800' },

  avatar: { width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center' },
  docText: { flexShrink: 1 },
  docName: { fontSize: 16, fontWeight: '800' },
  docSpecialty: { fontSize: 13, marginTop: 2 },
  docMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
  },
  docMetaText: { fontSize: 13, fontWeight: '600' },

  sectionTitle: { fontSize: 16, fontWeight: '800', marginBottom: 12 },
  waitRow: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 12 },
  waitTitle: { fontSize: 14, fontWeight: '800' },
  waitSub: { fontSize: 13, marginTop: 2 },
});
