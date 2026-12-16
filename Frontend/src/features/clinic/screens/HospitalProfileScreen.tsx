import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  Card,
  Chip,
  Icon,
  KeyValueRow,
  LoadingOverlay,
  PrimaryButton,
  StatusBanner,
  StatusPill,
} from '../../../components';
import { useTheme } from '../../../theme';
import { getHospital, listDepartments, listDoctors } from '../../../api/services/catalog.api';
import type { DoctorDto } from '../../../api/types';
import { doctorStatusLabel, doctorStatusTone } from '../../../utils/status';
import type { MainStackParamList } from '../../../navigation/types';

type Props = NativeStackScreenProps<MainStackParamList, 'HospitalProfile'>;

export function HospitalProfileScreen({ navigation, route }: Props): React.JSX.Element {
  const theme = useTheme();
  const c = theme.colors;
  const { hospitalId, hospitalName } = route.params;

  const hospital = useQuery({ queryKey: ['hospital', hospitalId], queryFn: () => getHospital(hospitalId) });
  const departments = useQuery({
    queryKey: ['departments', hospitalId],
    queryFn: () => listDepartments(hospitalId),
  });
  const doctors = useQuery({
    queryKey: ['doctors', hospitalId, undefined],
    queryFn: () => listDoctors(hospitalId, {}),
  });

  const data = hospital.data;
  const isOpen = data?.isOpen ?? false;
  const activeDoctors = (doctors.data ?? []).filter((d) => d.availability === 'active').length;

  function continueToBooking(): void {
    navigation.navigate('DoctorSelection', { hospitalId, hospitalName: data?.name ?? hospitalName });
  }

  function renderDoctorRow(item: DoctorDto): React.JSX.Element {
    return (
      <View key={item.id} style={[styles.doctorRow, { borderBottomColor: c.border }]}>
        <View style={[styles.avatar, { backgroundColor: c.accent }]}>
          <Icon name="person" size={22} color={c.primary} />
        </View>
        <View style={styles.flex}>
          <Text style={[styles.doctorName, { color: c.text }]} numberOfLines={1}>
            {item.displayName}
          </Text>
          {item.specialty ? (
            <Text style={[styles.doctorSpecialty, { color: c.muted }]} numberOfLines={1}>
              {item.specialty}
            </Text>
          ) : null}
        </View>
        <StatusPill label={doctorStatusLabel(item.availability)} tone={doctorStatusTone(item.availability)} />
      </View>
    );
  }

  return (
    <SafeAreaView edges={['top']} style={[styles.safe, { backgroundColor: c.background }]}>
      {/* Branded top app bar with back */}
      <View style={[styles.appbar, { backgroundColor: c.background, borderBottomColor: c.border }]}>
        <View style={styles.brand}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Go back"
            onPress={() => navigation.goBack()}
            style={({ pressed }) => [styles.iconBtn, pressed ? { opacity: 0.6 } : null]}
          >
            <Icon name="arrow-back" size={24} color={c.primary} />
          </Pressable>
          <Text style={[styles.brandText, { color: c.primary }]}>MyTurn</Text>
        </View>
        <Icon name="notifications" size={24} color={c.muted} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {hospital.isLoading ? <LoadingOverlay label="Loading hospital" /> : null}
        {hospital.isError ? (
          <StatusBanner tone="error" message="Could not load this hospital. Pull back and retry." />
        ) : null}

        {/* Hero */}
        <View style={[styles.hero, { backgroundColor: c.primary, borderRadius: theme.radius.xl }]}>
          <View style={styles.heroWatermark} pointerEvents="none">
            <Icon name="local-hospital" size={170} color={c.surface} />
          </View>
          <View style={[styles.heroIcon, { backgroundColor: c.surface, borderRadius: theme.radius.md }]}>
            <Icon name="local-hospital" size={30} color={c.primary} />
          </View>
          <Text style={[styles.heroTitle, { color: c.surface }]}>{data?.name ?? hospitalName}</Text>
          {data?.location ? (
            <View style={styles.heroMetaRow}>
              <Icon name="location-on" size={16} color={c.surface} />
              <Text style={[styles.heroMeta, { color: c.surface }]} numberOfLines={2}>
                {data.location}
              </Text>
            </View>
          ) : null}
          <View style={styles.heroPill}>
            <StatusPill label={isOpen ? 'Open now' : 'Closed'} tone={isOpen ? 'success' : 'neutral'} />
          </View>
        </View>

        {data?.about ? (
          <Card>
            <Text style={[styles.about, { color: c.text }]}>{data.about}</Text>
          </Card>
        ) : null}

        {/* Contact & location */}
        <Text style={[styles.sectionTitle, { color: c.text }]}>Contact & Location</Text>
        <Card>
          {data?.address ? <KeyValueRow label="Address" value={data.address} /> : null}
          {data?.phone ? <KeyValueRow label="Phone" value={data.phone} /> : null}
          {data?.hours ? <KeyValueRow label="Hours" value={data.hours} /> : null}
          <KeyValueRow label="Timezone" value={data?.timezone ?? '-'} />
          <KeyValueRow label="Status" value={isOpen ? 'Open now' : 'Closed'} />
        </Card>

        {/* Departments */}
        <Text style={[styles.sectionTitle, { color: c.text }]}>Departments</Text>
        <Card>
          {departments.isLoading ? (
            <LoadingOverlay label="Loading departments" />
          ) : (departments.data ?? []).length > 0 ? (
            <View style={styles.chips}>
              {(departments.data ?? []).map((dept) => (
                <Chip key={dept.id} label={dept.name} onPress={continueToBooking} />
              ))}
            </View>
          ) : (
            <Text style={[styles.muted, { color: c.muted }]}>No departments listed yet.</Text>
          )}
        </Card>

        {/* Services */}
        <Text style={[styles.sectionTitle, { color: c.text }]}>Services</Text>
        <Card>
          {data?.services && data.services.length > 0 ? (
            <View style={styles.chips}>
              {data.services.map((service) => (
                <View
                  key={service}
                  style={[styles.serviceTag, { backgroundColor: c.accent, borderRadius: theme.radius.full }]}
                >
                  <Text style={[styles.serviceTagText, { color: c.primary }]}>{service}</Text>
                </View>
              ))}
            </View>
          ) : (
            <Text style={[styles.muted, { color: c.muted }]}>
              A full service directory is not available yet. Browse departments and doctors above to find care.
            </Text>
          )}
        </Card>

        {/* Doctors */}
        <Text style={[styles.sectionTitle, { color: c.text }]}>Doctors</Text>
        <Card>
          {doctors.isLoading ? (
            <LoadingOverlay label="Loading doctors" />
          ) : (doctors.data ?? []).length > 0 ? (
            <View>{(doctors.data ?? []).map(renderDoctorRow)}</View>
          ) : (
            <Text style={[styles.muted, { color: c.muted }]}>No doctors listed yet.</Text>
          )}
        </Card>

        {/* Appointment availability + CTA */}
        <Card>
          <View style={styles.availRow}>
            <Icon name="event-available" size={22} color={c.primary} />
            <Text style={[styles.availText, { color: c.text }]}>
              {isOpen
                ? activeDoctors > 0
                  ? `${activeDoctors} doctor${activeDoctors > 1 ? 's' : ''} available now for booking`
                  : 'Open now - book your turn and track the live queue'
                : 'Currently closed - you can still book for the next open session'}
            </Text>
          </View>
          <PrimaryButton label="Book an appointment" icon="arrow-forward" onPress={continueToBooking} />
        </Card>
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
  brand: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  iconBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center', marginLeft: -8 },
  brandText: { fontSize: 22, fontWeight: '800', letterSpacing: -0.2 },

  scroll: { padding: 20, paddingBottom: 32 },

  hero: { padding: 20, overflow: 'hidden', marginBottom: 16 },
  heroWatermark: { position: 'absolute', top: -40, right: -30, opacity: 0.12 },
  heroIcon: { width: 52, height: 52, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  heroTitle: { fontSize: 24, fontWeight: '800', letterSpacing: -0.3 },
  heroMetaRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 8 },
  heroMeta: { flex: 1, fontSize: 14, fontWeight: '600', opacity: 0.95 },
  heroPill: { marginTop: 14 },

  about: { fontSize: 15, lineHeight: 22 },

  sectionTitle: { fontSize: 18, fontWeight: '800', marginTop: 18, marginBottom: 8 },
  muted: { fontSize: 14, lineHeight: 20 },

  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  serviceTag: { paddingVertical: 6, paddingHorizontal: 12 },
  serviceTagText: { fontSize: 13, fontWeight: '700' },

  flex: { flex: 1 },
  doctorRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, borderBottomWidth: 1 },
  avatar: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  doctorName: { fontSize: 15, fontWeight: '800', letterSpacing: -0.2 },
  doctorSpecialty: { fontSize: 13, fontWeight: '600', marginTop: 2 },

  availRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 14 },
  availText: { flex: 1, fontSize: 14, fontWeight: '600', lineHeight: 20 },
});
