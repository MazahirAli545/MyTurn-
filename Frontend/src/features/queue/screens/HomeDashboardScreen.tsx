import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import { useNavigation } from '@react-navigation/native';
import type { CompositeNavigationProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import {
  Card,
  Icon,
  LoadingOverlay,
  PrimaryButton,
  StatusBanner,
  StatusPill,
  type IconName,
} from '../../../components';
import { useTheme } from '../../../theme';
import { useConnectionStatus } from '../../../hooks';
import { appointmentStatusLabel, connectionBanner, formatEta, queueStatusLabel } from '../../../utils/status';
import { listAppointments } from '../../../api/services/appointments.api';
import type { AppointmentDto } from '../../../api/types';
import { useMyQueue } from '../hooks/useMyQueue';
import type { MainStackParamList, MainTabParamList } from '../../../navigation/types';

const ACTIVE_STATUSES = new Set(['booked', 'confirmed', 'today']);

type HomeNav = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabParamList, 'Home'>,
  NativeStackNavigationProp<MainStackParamList>
>;

const SERVICES: { icon: IconName; label: string }[] = [
  { icon: 'vaccines', label: 'Vaccination' },
  { icon: 'science', label: 'Lab Tests' },
  { icon: 'medication', label: 'Pharmacy' },
  { icon: 'psychology', label: 'Counselling' },
];

export function HomeDashboardScreen(): React.JSX.Element {
  const theme = useTheme();
  const c = theme.colors;
  const navigation = useNavigation<HomeNav>();
  const query = useMyQueue();
  const appointments = useQuery({ queryKey: ['appointments'], queryFn: () => listAppointments() });
  const activeAppointments = (appointments.data ?? []).filter((a) => ACTIVE_STATUSES.has(a.status));
  const connection = useConnectionStatus();
  const banner = connectionBanner(connection);

  function renderAppointment(item: AppointmentDto): React.JSX.Element {
    const isWalkIn = item.type === 'walk_in';
    const when = item.scheduledAt
      ? new Date(item.scheduledAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      : 'Walk-in';
    const day = item.scheduledAt ? new Date(item.scheduledAt).toLocaleDateString() : 'Today';
    return (
      <Pressable
        key={item.id}
        accessibilityRole="button"
        onPress={() => navigation.navigate('LiveQueue', { appointmentId: item.id, doctorId: item.doctorId })}
        style={({ pressed }) => [
          styles.apptCard,
          { backgroundColor: c.surface, borderColor: c.border, borderRadius: theme.radius.lg },
          pressed ? { opacity: 0.9 } : null,
        ]}
      >
        <View style={[styles.apptTile, { backgroundColor: c.accent, borderRadius: theme.radius.md }]}>
          <Icon name={isWalkIn ? 'directions-walk' : 'event'} size={22} color={c.primary} />
        </View>
        <View style={styles.flex}>
          <Text style={[styles.apptTitle, { color: c.text }]}>
            {isWalkIn ? 'Walk-in visit' : 'Scheduled visit'}
          </Text>
          <Text style={[styles.apptSub, { color: c.muted }]} numberOfLines={1}>
            {day} - {when}
          </Text>
        </View>
        <StatusPill
          label={appointmentStatusLabel(item.status)}
          tone={item.status === 'today' ? 'info' : 'success'}
        />
        <Icon name="chevron-right" size={22} color={c.muted} />
      </Pressable>
    );
  }

  return (
    <SafeAreaView edges={['top']} style={[styles.safe, { backgroundColor: c.background }]}>
      {/* Branded top app bar */}
      <View style={[styles.header, { borderBottomColor: c.border, backgroundColor: c.background }]}>
        <View style={styles.brand}>
          <Icon name="medical-services" size={26} color={c.primary} />
          <Text style={[styles.brandText, { color: c.primary }]}>MyTurn</Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Notifications"
          onPress={() => navigation.navigate('Alerts')}
          style={({ pressed }) => [styles.iconBtn, pressed ? { opacity: 0.6 } : null]}
        >
          <Icon name="notifications" size={24} color={c.muted} />
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Welcome */}
        <View style={styles.welcome}>
          <Text style={[styles.h1, { color: c.text }]}>Welcome back</Text>
          <Text style={[styles.subtitle, { color: c.muted }]}>
            Check your current standing and estimated time.
          </Text>
        </View>

        {banner ? <StatusBanner tone={banner.tone} message={banner.message} /> : null}
        {query.isLoading ? <LoadingOverlay label="Loading your status" /> : null}
        {query.isError ? <StatusBanner tone="error" message="Could not load your status." /> : null}

        {/* Your active appointments - shown at the top when this phone has any */}
        {activeAppointments.length > 0 ? (
          <View style={styles.apptSection}>
            <Text style={[styles.sectionTitle, styles.apptHeading, { color: c.text }]}>
              Your active appointments
            </Text>
            {activeAppointments.map(renderAppointment)}
          </View>
        ) : null}

        {/* Active Queue - only a real current snapshot with no better appointment context */}
        {query.data && activeAppointments.length === 0 ? (
          <Card>
            <View style={[styles.queueHeader, { borderBottomColor: c.border }]}>
              <View style={styles.brand}>
                <View style={[styles.liveDot, { backgroundColor: c.primary }]} />
                <Text style={[styles.eyebrow, { color: c.primary }]}>ACTIVE QUEUE</Text>
              </View>
              <Text style={[styles.queueMeta, { color: c.muted }]}>Position {query.data.position}</Text>
            </View>

            {/* Token circle */}
            <View style={styles.tokenWrap}>
              <View style={[styles.tokenCircle, { borderColor: c.primary, backgroundColor: c.surface }]}>
                <Text style={[styles.tokenLabel, { color: c.muted }]}>YOUR TOKEN</Text>
                <Text style={[styles.tokenValue, { color: c.primary }]}>{query.data.yourToken}</Text>
              </View>
            </View>

            {/* Stat boxes */}
            <View style={styles.statsRow}>
              <View style={[styles.statBox, { backgroundColor: c.accent, borderColor: c.border }]}>
                <Text style={[styles.statLabel, { color: c.muted }]}>Now Serving</Text>
                <Text style={[styles.statValue, { color: c.primary }]}>{query.data.currentToken ?? '-'}</Text>
              </View>
              <View style={[styles.statBox, { backgroundColor: c.accent, borderColor: c.border }]}>
                <Text style={[styles.statLabel, { color: c.muted }]}>People Ahead</Text>
                <Text style={[styles.statValue, { color: c.primary }]}>{query.data.patientsAhead}</Text>
              </View>
            </View>

            {/* Estimated wait bar */}
            <View style={[styles.etaBar, { backgroundColor: c.primary, borderRadius: theme.radius.md }]}>
              <Icon name="hourglass-top" size={28} color={c.surface} />
              <View style={styles.etaTextWrap}>
                <Text style={[styles.etaLabel, { color: c.surface }]}>Estimated Wait Time</Text>
                <Text style={[styles.etaValue, { color: c.surface }]}>{formatEta(query.data.etaSeconds)}</Text>
              </View>
            </View>

            <View style={styles.cta}>
              <PrimaryButton
                label="Track Live Queue"
                icon="arrow-forward"
                onPress={() => navigation.navigate('LiveQueue')}
              />
            </View>
          </Card>
        ) : null}

        {/* Booking Info + Facility Directions - only when a real queue snapshot exists */}
        {query.data ? (
          <>
        <Card>
          <View style={styles.cardTitleRow}>
            <Icon name="event" size={22} color={c.primary} />
            <Text style={[styles.cardTitle, { color: c.text }]}>Booking Info</Text>
          </View>
          <View style={[styles.bookingRow, { borderBottomColor: c.border }]}>
            <View style={styles.flex}>
              <Text style={[styles.miniLabel, { color: c.muted }]}>Practitioner</Text>
              <Text style={[styles.bookingValue, { color: c.text }]}>Dr. Sarah Mitchell</Text>
            </View>
            <View style={[styles.avatar, { backgroundColor: c.accent }]}>
              <Icon name="person" size={26} color={c.primary} />
            </View>
          </View>
          <View style={styles.bookingRowLast}>
            <View style={styles.flex}>
              <Text style={[styles.miniLabel, { color: c.muted }]}>Check-in Time</Text>
              <Text style={[styles.bookingValue, { color: c.text }]}>10:45 AM, Today</Text>
            </View>
            <StatusPill label={queueStatusLabel(query.data?.status ?? 'waiting')} tone="success" />
          </View>
        </Card>

        {/* Facility Directions */}
        <Card>
          <View style={[styles.mapArea, { backgroundColor: c.accent, borderRadius: theme.radius.md }]}>
            <Icon name="map" size={40} color={c.primary} />
            <View style={[styles.mapChip, { backgroundColor: c.surface, borderColor: c.border }]}>
              <Text style={[styles.mapChipText, { color: c.primary }]}>200m away</Text>
            </View>
          </View>
          <View style={styles.facilityRow}>
            <View style={styles.flex}>
              <Text style={[styles.facilityTitle, { color: c.text }]}>Facility Directions</Text>
              <Text style={[styles.facilitySub, { color: c.muted }]}>Gate 4, Building B, 2nd Floor</Text>
            </View>
            <Icon name="near-me" size={24} color={c.primary} />
          </View>
        </Card>
          </>
        ) : null}

        {/* Browse Hospitals */}
        <Card>
          <View style={styles.cardTitleRow}>
            <Icon name="local-hospital" size={22} color={c.primary} />
            <Text style={[styles.cardTitle, { color: c.text }]}>Hospitals</Text>
          </View>
          <Text style={[styles.hospitalsSub, { color: c.muted }]}>
            Browse registered hospitals, view their profile, departments and doctors, then book your turn.
          </Text>
          <PrimaryButton
            label="Browse hospitals"
            icon="arrow-forward"
            onPress={() => navigation.navigate('HospitalSelection')}
          />
        </Card>

        {/* Health Services */}
        <Text style={[styles.sectionTitle, { color: c.text }]}>Health Services</Text>
        <View style={styles.servicesGrid}>
          {SERVICES.map((s) => (
            <Pressable
              key={s.label}
              accessibilityRole="button"
              onPress={() => navigation.navigate('HospitalSelection')}
              style={({ pressed }) => [
                styles.serviceTile,
                { backgroundColor: c.surface, borderColor: c.border, borderRadius: theme.radius.lg },
                pressed ? { opacity: 0.8 } : null,
              ]}
            >
              <View style={[styles.serviceIcon, { backgroundColor: c.accent }]}>
                <Icon name={s.icon} size={24} color={c.primary} />
              </View>
              <Text style={[styles.serviceLabel, { color: c.text }]}>{s.label}</Text>
            </Pressable>
          ))}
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
  brand: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  brandText: { fontSize: 22, fontWeight: '800', letterSpacing: -0.2 },
  iconBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  scroll: { padding: 20, paddingBottom: 32 },
  welcome: { marginBottom: 16 },
  h1: { fontSize: 28, fontWeight: '800', letterSpacing: -0.3 },
  subtitle: { fontSize: 15, marginTop: 4, lineHeight: 21 },
  apptSection: { marginBottom: 4 },
  apptHeading: { marginTop: 0 },
  apptCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    padding: 12,
    marginBottom: 10,
  },
  apptTile: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  apptTitle: { fontSize: 15, fontWeight: '800' },
  apptSub: { fontSize: 13, fontWeight: '600', marginTop: 2 },

  queueHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 12,
    marginBottom: 4,
    borderBottomWidth: 1,
  },
  liveDot: { width: 10, height: 10, borderRadius: 5 },
  eyebrow: { fontSize: 12, fontWeight: '800', letterSpacing: 0.8 },
  queueMeta: { fontSize: 12, fontWeight: '700' },

  tokenWrap: { alignItems: 'center', marginVertical: 20 },
  tokenCircle: {
    width: 190,
    height: 190,
    borderRadius: 95,
    borderWidth: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tokenLabel: { fontSize: 12, fontWeight: '700', letterSpacing: 1, marginBottom: 2 },
  tokenValue: { fontSize: 52, fontWeight: '800', letterSpacing: -1 },

  statsRow: { flexDirection: 'row', gap: 12, marginBottom: 12 },
  statBox: { flex: 1, borderWidth: 1, borderRadius: 12, padding: 14 },
  statLabel: { fontSize: 12, fontWeight: '700', marginBottom: 6 },
  statValue: { fontSize: 22, fontWeight: '800' },

  etaBar: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16, marginBottom: 14 },
  etaTextWrap: { flex: 1 },
  etaLabel: { fontSize: 12, fontWeight: '700', opacity: 0.9 },
  etaValue: { fontSize: 22, fontWeight: '800', marginTop: 2 },
  cta: { marginTop: 2 },

  cardTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 14 },
  cardTitle: { fontSize: 18, fontWeight: '800' },
  hospitalsSub: { fontSize: 14, lineHeight: 20, marginBottom: 14 },
  bookingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 14,
    marginBottom: 14,
    borderBottomWidth: 1,
  },
  bookingRowLast: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  flex: { flex: 1 },
  miniLabel: { fontSize: 12, fontWeight: '700', marginBottom: 3 },
  bookingValue: { fontSize: 16, fontWeight: '700' },
  avatar: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center', marginLeft: 12 },

  mapArea: { height: 150, alignItems: 'center', justifyContent: 'center', overflow: 'hidden', marginBottom: 12 },
  mapChip: {
    position: 'absolute',
    bottom: 10,
    left: 10,
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 4,
    paddingHorizontal: 10,
  },
  mapChipText: { fontSize: 12, fontWeight: '800' },
  facilityRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  facilityTitle: { fontSize: 15, fontWeight: '800' },
  facilitySub: { fontSize: 13, marginTop: 2 },

  sectionTitle: { fontSize: 18, fontWeight: '800', marginTop: 20, marginBottom: 12 },

  servicesGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  serviceTile: {
    width: '48%',
    borderWidth: 1,
    paddingVertical: 20,
    alignItems: 'center',
    marginBottom: 12,
  },
  serviceIcon: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
  serviceLabel: { fontSize: 14, fontWeight: '700' },
});
