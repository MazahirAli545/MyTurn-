import React from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import {
  EmptyState,
  Icon,
  LoadingOverlay,
  PrimaryButton,
  ScreenContainer,
  StatusBanner,
  StatusPill,
  type IconName,
  type PillTone,
} from '../../../components';
import { useTheme } from '../../../theme';
import { listAppointments } from '../../../api/services/appointments.api';
import type { AppointmentDto } from '../../../api/types';
import { appointmentStatusLabel } from '../../../utils/status';
import type { MainStackParamList } from '../../../navigation/types';

const ACTIVE = new Set(['booked', 'confirmed', 'today']);

function statusTone(status: string): PillTone {
  if (status === 'cancelled') return 'error';
  if (status === 'completed') return 'neutral';
  if (status === 'today') return 'info';
  return 'success';
}

export function TodaysAppointmentScreen(): React.JSX.Element {
  const theme = useTheme();
  const c = theme.colors;
  const navigation = useNavigation<NativeStackNavigationProp<MainStackParamList>>();
  const query = useQuery({ queryKey: ['appointments'], queryFn: () => listAppointments() });

  function renderItem({ item }: { item: AppointmentDto }): React.JSX.Element {
    const isActive = ACTIVE.has(item.status);
    const icon: IconName = item.type === 'walk_in' ? 'directions-walk' : 'event';
    const title = item.type === 'walk_in' ? 'Walk-in visit' : 'Scheduled visit';
    const when = item.scheduledAt
      ? new Date(item.scheduledAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      : 'Walk-in';
    const day = item.scheduledAt ? new Date(item.scheduledAt).toLocaleDateString() : 'Today';

    return (
      <Pressable
        accessibilityRole="button"
        disabled={!isActive}
        onPress={isActive ? () => navigation.navigate('LiveQueue', { appointmentId: item.id, doctorId: item.doctorId }) : undefined}
        style={({ pressed }) => [
          styles.card,
          { backgroundColor: c.surface, borderColor: c.border, borderRadius: theme.radius.lg },
          pressed && isActive ? { opacity: 0.9 } : null,
        ]}
      >
        <View style={styles.cardTop}>
          <View style={[styles.tile, { backgroundColor: c.accent, borderRadius: theme.radius.md }]}>
            <Icon name={icon} size={24} color={c.primary} />
          </View>
          <View style={styles.flex}>
            <Text style={[styles.cardTitle, { color: c.text }]}>{title}</Text>
            <Text style={[styles.cardSub, { color: c.muted }]}>{day}</Text>
          </View>
          {isActive ? <Icon name="chevron-right" size={22} color={c.muted} /> : null}
        </View>
        <View style={[styles.cardBottom, { borderTopColor: c.border }]}>
          <View style={styles.timeWrap}>
            <Icon name="schedule" size={16} color={c.muted} />
            <Text style={[styles.timeText, { color: c.text }]}>{when}</Text>
          </View>
          <StatusPill label={appointmentStatusLabel(item.status)} tone={statusTone(item.status)} />
        </View>
      </Pressable>
    );
  }

  function ListHeader(): React.JSX.Element {
    return (
      <View>
        <Text style={[styles.title, { color: c.text }]}>Today&apos;s schedule</Text>
        <Text style={[styles.subtitle, { color: c.muted }]}>
          Manage and monitor your upcoming medical appointments.
        </Text>
        {query.isError ? <StatusBanner tone="error" message="Could not load appointments. Pull to retry." /> : null}
        <Text style={[styles.sectionLabel, { color: c.muted }]}>ACTIVE QUEUE</Text>
      </View>
    );
  }

  function ListFooter(): React.JSX.Element {
    return (
      <View style={styles.footer}>
        {/* Wait time estimate */}
        <View style={[styles.waitCard, { backgroundColor: c.primary, borderRadius: theme.radius.lg }]}>
          <Text style={[styles.waitLabel, { color: c.surface }]}>WAIT TIME ESTIMATE</Text>
          <View style={styles.waitValueRow}>
            <Text style={[styles.waitValue, { color: c.surface }]}>12</Text>
            <Text style={[styles.waitUnit, { color: c.surface }]}>Minutes</Text>
          </View>
          <Text style={[styles.waitSub, { color: c.surface }]}>
            Current average wait for general practitioners in your branch.
          </Text>
        </View>

        {/* Facility card */}
        <View style={[styles.facilityCard, { backgroundColor: c.surface, borderColor: c.border, borderRadius: theme.radius.lg }]}>
          <View style={[styles.mapArea, { backgroundColor: c.accent, borderRadius: theme.radius.md }]}>
            <Icon name="map" size={36} color={c.primary} />
            <View style={[styles.mapChip, { backgroundColor: c.surface, borderColor: c.border }]}>
              <Icon name="location-on" size={14} color={c.primary} />
              <Text style={[styles.mapChipText, { color: c.primary }]}>Central Hospital, Wing B</Text>
            </View>
          </View>
          <Text style={[styles.facilityTitle, { color: c.text }]}>Current Facility</Text>
          <Text style={[styles.facilitySub, { color: c.muted }]}>
            All appointments listed are for the Main Campus facility.
          </Text>
        </View>

        <PrimaryButton
          label="Book appointment"
          icon="add"
          onPress={() => navigation.navigate('HospitalSelection')}
        />
      </View>
    );
  }

  if (query.isLoading) {
    return (
      <ScreenContainer>
        <Text style={[styles.title, { color: c.text }]}>Today&apos;s schedule</Text>
        <LoadingOverlay label="Loading appointments" />
      </ScreenContainer>
    );
  }

  if (query.data && query.data.length === 0) {
    return (
      <ScreenContainer>
        <Text style={[styles.title, { color: c.text }]}>Today&apos;s schedule</Text>
        <Text style={[styles.subtitle, { color: c.muted }]}>
          Manage and monitor your upcoming medical appointments.
        </Text>
        <View style={styles.grow}>
          <EmptyState
            title="No appointments today"
            subtitle="Your schedule is clear. Book or check in to join a queue."
            actionLabel="Book appointment"
            onAction={() => navigation.navigate('HospitalSelection')}
          />
        </View>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <FlatList
        data={query.data ?? []}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        ListHeaderComponent={ListHeader}
        ListFooterComponent={ListFooter}
        onRefresh={() => query.refetch()}
        refreshing={query.isFetching}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 28, fontWeight: '800', letterSpacing: -0.3 },
  subtitle: { fontSize: 15, marginTop: 4, marginBottom: 12, lineHeight: 21 },
  sectionLabel: { fontSize: 12, fontWeight: '800', letterSpacing: 1, marginTop: 8, marginBottom: 8 },
  grow: { flex: 1 },
  flex: { flex: 1 },
  listContent: { paddingBottom: 24 },

  card: { borderWidth: 1, padding: 14, marginBottom: 12 },
  cardTop: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  tile: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  cardTitle: { fontSize: 16, fontWeight: '800' },
  cardSub: { fontSize: 13, marginTop: 2 },
  cardBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    marginTop: 12,
    paddingTop: 12,
  },
  timeWrap: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  timeText: { fontSize: 14, fontWeight: '700' },

  footer: { marginTop: 8 },
  waitCard: { padding: 18, marginBottom: 14 },
  waitLabel: { fontSize: 12, fontWeight: '800', letterSpacing: 1, opacity: 0.9 },
  waitValueRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 8, marginTop: 12 },
  waitValue: { fontSize: 36, fontWeight: '800', lineHeight: 38 },
  waitUnit: { fontSize: 14, fontWeight: '700', marginBottom: 4 },
  waitSub: { fontSize: 13, marginTop: 12, lineHeight: 19, opacity: 0.9 },

  facilityCard: { borderWidth: 1, padding: 14, marginBottom: 14 },
  mapArea: { height: 130, alignItems: 'center', justifyContent: 'center', overflow: 'hidden', marginBottom: 12 },
  mapChip: {
    position: 'absolute',
    bottom: 10,
    left: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  mapChipText: { fontSize: 12, fontWeight: '800' },
  facilityTitle: { fontSize: 15, fontWeight: '800' },
  facilitySub: { fontSize: 13, marginTop: 3, lineHeight: 19 },
});
