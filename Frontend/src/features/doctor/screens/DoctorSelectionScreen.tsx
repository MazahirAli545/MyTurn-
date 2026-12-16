import React, { useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  Chip,
  EmptyState,
  Icon,
  LoadingOverlay,
  PrimaryButton,
  StatusBanner,
  StatusPill,
} from '../../../components';
import { useTheme } from '../../../theme';
import { listDepartments, listDoctors } from '../../../api/services/catalog.api';
import type { DoctorDto } from '../../../api/types';
import { doctorStatusLabel, doctorStatusTone } from '../../../utils/status';
import type { MainStackParamList } from '../../../navigation/types';

type Props = NativeStackScreenProps<MainStackParamList, 'DoctorSelection'>;

export function DoctorSelectionScreen({ navigation, route }: Props): React.JSX.Element {
  const theme = useTheme();
  const c = theme.colors;
  const { hospitalId, hospitalName } = route.params;
  const [departmentId, setDepartmentId] = useState<string | undefined>(undefined);

  const departments = useQuery({
    queryKey: ['departments', hospitalId],
    queryFn: () => listDepartments(hospitalId),
  });
  const doctors = useQuery({
    queryKey: ['doctors', hospitalId, departmentId],
    queryFn: () => listDoctors(hospitalId, { departmentId }),
  });

  function renderItem({ item }: { item: DoctorDto }): React.JSX.Element {
    const available = item.availability === 'active';
    return (
      <View
        style={[
          styles.card,
          { backgroundColor: c.surface, borderColor: c.border, borderRadius: theme.radius.lg },
        ]}
      >
        <View style={styles.cardTop}>
          <View style={styles.identity}>
            <View style={[styles.avatar, { backgroundColor: c.accent }]}>
              <Icon name="person" size={30} color={c.primary} />
            </View>
            <View style={styles.flex}>
              <Text style={[styles.doctorName, { color: c.text }]} numberOfLines={2}>
                {item.displayName}
              </Text>
              {item.specialty ? (
                <Text style={[styles.specialty, { color: c.muted }]} numberOfLines={1}>
                  {item.specialty}
                </Text>
              ) : null}
            </View>
          </View>
          <StatusPill label={doctorStatusLabel(item.availability)} tone={doctorStatusTone(item.availability)} />
        </View>

        <View style={styles.metaRow}>
          <Icon name="schedule" size={18} color={c.primary} />
          <Text style={[styles.metaText, { color: c.muted }]}>Tap below to view available times</Text>
        </View>

        <PrimaryButton
          label={available ? 'Book Appointment' : 'View Schedule'}
          variant={available ? 'primary' : 'secondary'}
          onPress={() =>
            navigation.navigate('AppointmentBooking', {
              hospitalId,
              doctorId: item.id,
              doctorName: item.displayName,
            })
          }
        />
      </View>
    );
  }

  const header = (
    <View>
      {/* Clinic context */}
      <View style={styles.context}>
        <Text style={[styles.eyebrow, { color: c.primary }]}>NOW BOOKING AT</Text>
        <Text style={[styles.clinicName, { color: c.text }]}>{hospitalName}</Text>
      </View>

      {/* Department filter chips */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filters}
      >
        <Chip label="All Departments" selected={!departmentId} onPress={() => setDepartmentId(undefined)} />
        {(departments.data ?? []).map((dept) => (
          <Chip
            key={dept.id}
            label={dept.name}
            selected={departmentId === dept.id}
            onPress={() => setDepartmentId(dept.id)}
          />
        ))}
      </ScrollView>

      {doctors.isLoading ? <LoadingOverlay label="Loading doctors" /> : null}
      {doctors.isError ? <StatusBanner tone="error" message="Could not load doctors. Pull to retry." /> : null}
      {doctors.data && doctors.data.length === 0 ? (
        <EmptyState title="No doctors available" subtitle="Try another department." />
      ) : null}
    </View>
  );

  const footer =
    doctors.data && doctors.data.length > 0 ? (
      <View style={[styles.helpCard, { backgroundColor: c.accent, borderRadius: theme.radius.xl }]}>
        <View style={[styles.helpIcon, { backgroundColor: c.surface }]}>
          <Icon name="support-agent" size={24} color={c.primary} />
        </View>
        <Text style={[styles.helpTitle, { color: c.secondary }]}>Not sure who to see?</Text>
        <Text style={[styles.helpSub, { color: c.muted }]}>
          Our intake specialists can help direct you to the right department for your symptoms or health goals.
        </Text>
      </View>
    ) : null;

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

      <FlatList
        data={doctors.data ?? []}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        ListHeaderComponent={header}
        ListFooterComponent={footer}
        contentContainerStyle={styles.listContent}
        onRefresh={() => doctors.refetch()}
        refreshing={doctors.isFetching}
        showsVerticalScrollIndicator={false}
      />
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

  listContent: { padding: 20, paddingBottom: 32 },

  context: { marginBottom: 16 },
  eyebrow: { fontSize: 12, fontWeight: '800', letterSpacing: 1.2, marginBottom: 4 },
  clinicName: { fontSize: 26, fontWeight: '800', letterSpacing: -0.3 },

  filters: { paddingVertical: 4, paddingRight: 8, marginBottom: 8 },

  card: { borderWidth: 1, padding: 16, marginBottom: 12 },
  cardTop: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8, marginBottom: 12 },
  identity: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  avatar: { width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center' },
  flex: { flex: 1 },
  doctorName: { fontSize: 17, fontWeight: '800', letterSpacing: -0.2 },
  specialty: { fontSize: 13, fontWeight: '600', marginTop: 2 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 14 },
  metaText: { fontSize: 13, fontWeight: '600' },

  helpCard: { padding: 20, marginTop: 8 },
  helpIcon: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  helpTitle: { fontSize: 18, fontWeight: '800', marginBottom: 6 },
  helpSub: { fontSize: 14, lineHeight: 20, fontWeight: '500' },
});
