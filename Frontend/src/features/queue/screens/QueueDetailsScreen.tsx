import React from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  Card,
  EmptyState,
  Icon,
  LoadingOverlay,
  ScreenContainer,
  StatusBanner,
  StatusPill,
} from '../../../components';
import { useTheme } from '../../../theme';
import { getTimeline } from '../../../api/services/queue.api';
import type { TimelineItemDto } from '../../../api/types';
import { queueStatusLabel, queueStatusTone } from '../../../utils/status';
import { useMyQueue } from '../hooks/useMyQueue';
import type { MainStackParamList } from '../../../navigation/types';

type Props = NativeStackScreenProps<MainStackParamList, 'QueueDetails'>;

function formatTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function describe(item: TimelineItemDto): string {
  if (item.prevStatus) {
    return `Moved from ${queueStatusLabel(item.prevStatus)} to ${queueStatusLabel(item.nextStatus)}.`;
  }
  return item.eventType.replace(/_/g, ' ');
}

export function QueueDetailsScreen({ route }: Props): React.JSX.Element {
  const theme = useTheme();
  const c = theme.colors;
  const query = useQuery({
    queryKey: ['timeline', route.params.queueId],
    queryFn: () => getTimeline(route.params.queueId),
  });
  const myQueue = useMyQueue();
  const snapshot = myQueue.data;
  const items = query.data ?? [];
  const waitMins = snapshot ? Math.max(0, Math.round(snapshot.etaSeconds / 60)) : null;

  function renderItem({ item, index }: { item: TimelineItemDto; index: number }): React.JSX.Element {
    const isCurrent = index === 0;
    const isLast = index === items.length - 1;
    return (
      <View style={styles.timelineRow}>
        {/* Rail */}
        <View style={styles.rail}>
          <View
            style={[
              styles.node,
              isCurrent
                ? { backgroundColor: c.primary, borderColor: c.accent }
                : { backgroundColor: c.accent, borderColor: c.border },
            ]}
          >
            <Icon
              name={isCurrent ? 'radio-button-checked' : 'check-circle'}
              size={isCurrent ? 18 : 16}
              color={isCurrent ? c.surface : c.muted}
            />
          </View>
          {!isLast ? <View style={[styles.railLine, { backgroundColor: c.border }]} /> : null}
        </View>

        {/* Card */}
        <View
          style={[
            styles.eventCard,
            {
              borderRadius: theme.radius.lg,
              backgroundColor: isCurrent ? c.surface : c.background,
              borderColor: isCurrent ? c.primary : c.border,
              borderWidth: isCurrent ? 2 : 1,
            },
          ]}
        >
          <View style={styles.eventHead}>
            <Text style={[styles.eventEyebrow, { color: isCurrent ? c.primary : c.muted }]}>
              {isCurrent ? 'CURRENT STEP' : 'COMPLETED'}
            </Text>
            <Text style={[styles.eventTime, { color: isCurrent ? c.primary : c.muted }]}>
              {formatTime(item.at)}
            </Text>
          </View>
          <Text style={[styles.eventTitle, { color: c.text }]}>{queueStatusLabel(item.nextStatus)}</Text>
          <Text style={[styles.eventDesc, { color: c.muted }]}>{describe(item)}</Text>
        </View>
      </View>
    );
  }

  const header = (
    <View>
      {query.isError ? <StatusBanner tone="error" message="Could not load the timeline." /> : null}

      {/* Status card */}
      <Card>
        <View style={styles.statusRow}>
          <View style={[styles.statusIcon, { backgroundColor: c.primary }]}>
            <Icon name="assignment" size={30} color={c.surface} />
          </View>
          <View style={styles.flex}>
            <Text style={[styles.statusTitle, { color: c.text }]}>General Consultation</Text>
            <Text style={[styles.statusSub, { color: c.muted }]}>MyTurn Clinic • Live queue status</Text>
          </View>
        </View>
        <View style={styles.statusMeta}>
          <StatusPill
            label={queueStatusLabel(snapshot?.status ?? 'waiting')}
            tone={queueStatusTone(snapshot?.status ?? 'waiting')}
          />
          <Text style={[styles.ticket, { color: c.muted }]}>Ticket: {snapshot?.yourToken ?? '—'}</Text>
        </View>
      </Card>

      {/* Wait time card */}
      <Card>
        <View style={styles.waitCard}>
          <Text style={[styles.waitLabel, { color: c.muted }]}>EST. WAIT TIME</Text>
          <View style={styles.waitValueRow}>
            <Text style={[styles.waitValue, { color: c.primary }]}>{waitMins ?? '—'}</Text>
            <Text style={[styles.waitUnit, { color: c.primary }]}>min</Text>
          </View>
          <Text style={[styles.waitSub, { color: c.muted }]}>
            {snapshot ? `${snapshot.patientsAhead} patients ahead of you` : 'Waiting for live update'}
          </Text>
        </View>
      </Card>

      <Text style={[styles.sectionTitle, { color: c.text }]}>Activity Log</Text>
      {query.isLoading ? <LoadingOverlay label="Loading timeline" /> : null}
    </View>
  );

  return (
    <ScreenContainer>
      <FlatList
        data={items}
        keyExtractor={(item) => String(item.sequence)}
        renderItem={renderItem}
        ListHeaderComponent={header}
        ListEmptyComponent={
          !query.isLoading && query.isSuccess ? (
            <EmptyState title="Just joined" subtitle="Your queue events will appear here." />
          ) : null
        }
        onRefresh={() => query.refetch()}
        refreshing={query.isFetching}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  listContent: { paddingBottom: 24 },
  flex: { flex: 1 },

  statusRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  statusIcon: { width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center' },
  statusTitle: { fontSize: 20, fontWeight: '800', letterSpacing: -0.2 },
  statusSub: { fontSize: 13, marginTop: 3, lineHeight: 18 },
  statusMeta: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 16 },
  ticket: { fontSize: 13, fontWeight: '700' },

  waitCard: { alignItems: 'center', paddingVertical: 6 },
  waitLabel: { fontSize: 12, fontWeight: '800', letterSpacing: 1 },
  waitValueRow: { flexDirection: 'row', alignItems: 'baseline', marginTop: 6 },
  waitValue: { fontSize: 46, fontWeight: '800', letterSpacing: -1 },
  waitUnit: { fontSize: 18, fontWeight: '800', marginLeft: 2 },
  waitSub: { fontSize: 14, marginTop: 6 },

  sectionTitle: { fontSize: 20, fontWeight: '800', marginTop: 18, marginBottom: 12 },

  timelineRow: { flexDirection: 'row', gap: 12 },
  rail: { width: 40, alignItems: 'center' },
  node: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  railLine: { width: 2, flex: 1, marginTop: 4, marginBottom: 4 },
  eventCard: { flex: 1, padding: 14, marginBottom: 14 },
  eventHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 },
  eventEyebrow: { fontSize: 12, fontWeight: '800', letterSpacing: 0.8 },
  eventTime: { fontSize: 12, fontWeight: '800' },
  eventTitle: { fontSize: 18, fontWeight: '800' },
  eventDesc: { fontSize: 13, marginTop: 4, lineHeight: 19, textTransform: 'capitalize' },
});
