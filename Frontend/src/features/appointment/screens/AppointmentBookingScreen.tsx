import React, { useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  Card,
  Icon,
  PrimaryButton,
  ScreenContainer,
  StatusBanner,
} from '../../../components';
import { useTheme } from '../../../theme';
import { createAppointment } from '../../../api/services/appointments.api';
import type { AppointmentType } from '../../../api/types';
import type { MainStackParamList } from '../../../navigation/types';

type Props = NativeStackScreenProps<MainStackParamList, 'AppointmentBooking'>;

const SLOT_OPTIONS = [
  { label: 'In 30 min', minutes: 30 },
  { label: 'In 1 hour', minutes: 60 },
  { label: 'In 2 hours', minutes: 120 },
];

export function AppointmentBookingScreen({ navigation, route }: Props): React.JSX.Element {
  const theme = useTheme();
  const c = theme.colors;
  const queryClient = useQueryClient();
  const { hospitalId, doctorId, doctorName } = route.params;
  const [type, setType] = useState<AppointmentType>('walk_in');
  const [slotMinutes, setSlotMinutes] = useState<number | null>(null);
  const [insuranceConfirmed, setInsuranceConfirmed] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const idempotencyKey = useRef(`${Date.now()}-${Math.random().toString(36).slice(2)}`).current;

  const scheduledAt = useMemo(
    () => (type === 'slot' && slotMinutes ? new Date(Date.now() + slotMinutes * 60000).toISOString() : undefined),
    [type, slotMinutes],
  );

  const mutation = useMutation({
    mutationFn: () => createAppointment({ hospitalId, doctorId, type, scheduledAt, idempotencyKey }),
    onSuccess: (result) => {
      void queryClient.invalidateQueries({ queryKey: ['appointments'] });
      void queryClient.invalidateQueries({ queryKey: ['myQueue'] });
      navigation.replace('AppointmentConfirmation', { token: result.queue.token, doctorId });
    },
  });

  function onSubmit(): void {
    if (type === 'slot' && !slotMinutes) {
      setFormError('Choose a time for your appointment.');
      return;
    }
    setFormError(null);
    mutation.mutate();
  }

  const isWalkIn = type === 'walk_in';

  return (
    <ScreenContainer scroll>
      {/* Header */}
      <Text style={[styles.title, { color: c.text }]}>Book appointment</Text>
      <Text style={[styles.subtitle, { color: c.muted }]}>Precision scheduling for your health needs.</Text>

      {/* Doctor summary */}
      <Card>
        <View style={styles.doctorRow}>
          <View style={[styles.avatar, { backgroundColor: c.accent, borderColor: c.primary }]}>
            <Icon name="person" size={34} color={c.primary} />
          </View>
          <View style={styles.flex}>
            <View style={[styles.tagPill, { backgroundColor: c.accent }]}>
              <Text style={[styles.tagText, { color: c.primary }]}>PRIMARY CARE</Text>
            </View>
            <Text style={[styles.doctorName, { color: c.text }]}>{doctorName}</Text>
            <View style={styles.ratingRow}>
              <Icon name="star" size={16} color={c.warning} />
              <Text style={[styles.ratingText, { color: c.muted }]}>4.9 (124 reviews)</Text>
            </View>
          </View>
        </View>
        <View style={[styles.divider, { borderTopColor: c.border }]} />
        <View style={styles.metaRow}>
          <Icon name="location-on" size={20} color={c.muted} />
          <Text style={[styles.metaText, { color: c.muted }]}>City Health Plaza, Suite 402</Text>
        </View>
        <View style={styles.metaRow}>
          <Icon name="schedule" size={20} color={c.muted} />
          <Text style={[styles.metaText, { color: c.muted }]}>Available today until 5:00 PM</Text>
        </View>
      </Card>

      {/* Mode segmented control */}
      <View style={[styles.segment, { backgroundColor: c.accent, borderRadius: theme.radius.md }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ selected: isWalkIn }}
          onPress={() => setType('walk_in')}
          style={[
            styles.segmentBtn,
            { borderRadius: theme.radius.sm },
            isWalkIn ? { backgroundColor: c.primary } : null,
          ]}
        >
          <Text style={[styles.segmentText, { color: isWalkIn ? c.surface : c.muted }]}>Walk-in</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ selected: !isWalkIn }}
          onPress={() => setType('slot')}
          style={[
            styles.segmentBtn,
            { borderRadius: theme.radius.sm },
            !isWalkIn ? { backgroundColor: c.primary } : null,
          ]}
        >
          <Text style={[styles.segmentText, { color: !isWalkIn ? c.surface : c.muted }]}>Scheduled</Text>
        </Pressable>
      </View>

      {isWalkIn ? (
        /* Current queue estimation */
        <Card>
          <View style={[styles.queueHeader, { borderBottomColor: c.border }]}>
            <View style={styles.flex}>
              <Text style={[styles.queueTitle, { color: c.primary }]}>Current Queue</Text>
              <Text style={[styles.queueSub, { color: c.muted }]}>Live estimation for walk-in patients</Text>
            </View>
            <View style={styles.queueEta}>
              <Text style={[styles.queueEtaValue, { color: c.primary }]}>~15 min</Text>
              <Text style={[styles.queueSub, { color: c.muted }]}>Estimated Wait</Text>
            </View>
          </View>
          <View style={styles.waitingRow}>
            <View style={[styles.waitingIcon, { backgroundColor: c.accent }]}>
              <Icon name="groups" size={24} color={c.primary} />
            </View>
            <View style={styles.flex}>
              <Text style={[styles.waitingTitle, { color: c.text }]}>3 patients currently waiting</Text>
              <Text style={[styles.queueSub, { color: c.muted }]}>Next slot likely at 2:15 PM</Text>
            </View>
          </View>
          <View style={[styles.noteBox, { borderColor: c.border, backgroundColor: c.background, borderRadius: theme.radius.md }]}>
            <Text style={[styles.noteText, { color: c.muted }]}>
              Walk-in check-in secures your place in the digital queue. Please arrive within 10 minutes of checking in
              to maintain your position.
            </Text>
          </View>
        </Card>
      ) : (
        /* Scheduled time selection */
        <Card>
          <Text style={[styles.pickLabel, { color: c.text }]}>Select a time</Text>
          <View style={styles.slotGrid}>
            {SLOT_OPTIONS.map((option) => {
              const selected = slotMinutes === option.minutes;
              return (
                <Pressable
                  key={option.minutes}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  onPress={() => setSlotMinutes(option.minutes)}
                  style={[
                    styles.slot,
                    {
                      borderRadius: theme.radius.md,
                      borderColor: selected ? c.primary : c.border,
                      backgroundColor: selected ? c.primary : c.surface,
                    },
                  ]}
                >
                  <Text style={[styles.slotText, { color: selected ? c.surface : c.text }]}>{option.label}</Text>
                </Pressable>
              );
            })}
          </View>
        </Card>
      )}

      {/* Insurance confirmation */}
      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{ checked: insuranceConfirmed }}
        onPress={() => setInsuranceConfirmed((v) => !v)}
        style={styles.insuranceRow}
      >
        <View
          style={[
            styles.checkbox,
            {
              borderColor: insuranceConfirmed ? c.primary : c.border,
              backgroundColor: insuranceConfirmed ? c.primary : c.surface,
              borderRadius: theme.radius.sm,
            },
          ]}
        >
          {insuranceConfirmed ? <Icon name="check" size={16} color={c.surface} /> : null}
        </View>
        <Text style={[styles.insuranceText, { color: c.muted }]}>
          I confirm that my insurance information is up to date. Additional charges may apply if insurance details are
          incorrect.
        </Text>
      </Pressable>

      {formError ? <StatusBanner tone="error" message={formError} /> : null}
      {mutation.isError ? (
        <StatusBanner tone="error" message="Could not book. Check your connection and try again." />
      ) : null}

      <PrimaryButton
        label={isWalkIn ? 'Check in and join queue' : 'Book and join queue'}
        icon="arrow-forward"
        onPress={onSubmit}
        loading={mutation.isPending}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 28, fontWeight: '800', letterSpacing: -0.3 },
  subtitle: { fontSize: 15, marginTop: 4, marginBottom: 12, lineHeight: 21 },
  flex: { flex: 1 },

  doctorRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  avatar: { width: 72, height: 72, borderRadius: 36, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  tagPill: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 3, borderRadius: 999, marginBottom: 4 },
  tagText: { fontSize: 11, fontWeight: '800', letterSpacing: 0.8 },
  doctorName: { fontSize: 19, fontWeight: '800' },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 3 },
  ratingText: { fontSize: 13, fontWeight: '600' },
  divider: { borderTopWidth: 1, marginVertical: 14 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8 },
  metaText: { fontSize: 14, fontWeight: '500' },

  segment: { flexDirection: 'row', padding: 4, marginVertical: 12 },
  segmentBtn: { flex: 1, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  segmentText: { fontSize: 14, fontWeight: '800' },

  queueHeader: { flexDirection: 'row', alignItems: 'flex-start', paddingBottom: 14, marginBottom: 14, borderBottomWidth: 1 },
  queueTitle: { fontSize: 18, fontWeight: '800' },
  queueSub: { fontSize: 13, marginTop: 2 },
  queueEta: { alignItems: 'flex-end' },
  queueEtaValue: { fontSize: 22, fontWeight: '800' },
  waitingRow: { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 14 },
  waitingIcon: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  waitingTitle: { fontSize: 15, fontWeight: '700' },
  noteBox: { borderWidth: 1, borderStyle: 'dashed', padding: 14 },
  noteText: { fontSize: 13, lineHeight: 20 },

  pickLabel: { fontSize: 16, fontWeight: '800', marginBottom: 12 },
  slotGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  slot: { borderWidth: 1, paddingVertical: 12, paddingHorizontal: 16, minHeight: 44, justifyContent: 'center' },
  slotText: { fontSize: 14, fontWeight: '700' },

  insuranceRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, marginVertical: 14 },
  checkbox: { width: 24, height: 24, borderWidth: 2, alignItems: 'center', justifyContent: 'center', marginTop: 1 },
  insuranceText: { flex: 1, fontSize: 13, lineHeight: 19 },
});
