import React, { useState } from 'react';
import { FlatList, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  EmptyState,
  Icon,
  LoadingOverlay,
  PrimaryButton,
  StatusBanner,
  StatusPill,
} from '../../../components';
import { useTheme } from '../../../theme';
import { listHospitals } from '../../../api/services/catalog.api';
import type { HospitalDto } from '../../../api/types';
import type { MainStackParamList } from '../../../navigation/types';

type Props = NativeStackScreenProps<MainStackParamList, 'HospitalSelection'>;

export function HospitalSelectionScreen({ navigation }: Props): React.JSX.Element {
  const theme = useTheme();
  const c = theme.colors;
  const [q, setQ] = useState('');
  const query = useQuery({ queryKey: ['hospitals', q], queryFn: () => listHospitals(q || undefined) });

  function renderItem({ item }: { item: HospitalDto }): React.JSX.Element {
    return (
      <View
        style={[
          styles.card,
          { backgroundColor: c.surface, borderColor: c.border, borderRadius: theme.radius.lg },
        ]}
      >
        <View style={styles.cardTop}>
          <View style={[styles.iconBlock, { backgroundColor: c.accent, borderRadius: theme.radius.md }]}>
            <Icon name="local-hospital" size={30} color={c.primary} />
          </View>
          <View style={styles.flex}>
            <View style={styles.titleRow}>
              <Text style={[styles.clinicName, { color: c.text }]} numberOfLines={2}>
                {item.name}
              </Text>
              <StatusPill label={item.isOpen ? 'Open' : 'Closed'} tone={item.isOpen ? 'success' : 'neutral'} />
            </View>
            {item.location ? (
              <View style={styles.metaRow}>
                <Icon name="location-on" size={16} color={c.muted} />
                <Text style={[styles.metaText, { color: c.muted }]} numberOfLines={1}>
                  {item.location}
                </Text>
              </View>
            ) : null}
          </View>
        </View>
        {item.services && item.services.length > 0 ? (
          <View style={styles.chips}>
            {item.services.slice(0, 3).map((service) => (
              <View
                key={service}
                style={[styles.serviceTag, { backgroundColor: c.accent, borderRadius: theme.radius.full }]}
              >
                <Text style={[styles.serviceTagText, { color: c.primary }]} numberOfLines={1}>
                  {service}
                </Text>
              </View>
            ))}
            {item.services.length > 3 ? (
              <View style={[styles.serviceTag, { backgroundColor: c.accent, borderRadius: theme.radius.full }]}>
                <Text style={[styles.serviceTagText, { color: c.primary }]}>+{item.services.length - 3}</Text>
              </View>
            ) : null}
          </View>
        ) : null}
        <View style={styles.cardCta}>
          <PrimaryButton
            label="View hospital"
            icon="arrow-forward"
            onPress={() =>
              navigation.navigate('HospitalProfile', { hospitalId: item.id, hospitalName: item.name })
            }
          />
        </View>
      </View>
    );
  }

  const header = (
    <View>
      {/* Hero search */}
      <View style={[styles.hero, { backgroundColor: c.primary, borderRadius: theme.radius.xl }]}>
        <View style={styles.heroWatermark} pointerEvents="none">
          <Icon name="local-hospital" size={190} color={c.surface} />
        </View>
        <Text style={[styles.heroTitle, { color: c.surface }]}>Browse Hospitals</Text>
        <Text style={[styles.heroSub, { color: c.surface }]}>
          Explore registered hospitals, view their profile, and book your turn.
        </Text>
        <View style={[styles.search, { backgroundColor: c.surface, borderRadius: theme.radius.md }]}>
          <Icon name="search" size={20} color={c.primary} />
          <TextInput
            value={q}
            onChangeText={setQ}
            placeholder="Search hospitals by name or location"
            placeholderTextColor={c.muted}
            style={[styles.searchInput, { color: c.text }]}
            accessibilityLabel="Search clinics"
            returnKeyType="search"
          />
        </View>
      </View>

      <Text style={[styles.sectionTitle, { color: c.text }]}>Registered Hospitals</Text>

      {query.isLoading ? <LoadingOverlay label="Loading hospitals" /> : null}
      {query.isError ? <StatusBanner tone="error" message="Could not load hospitals. Pull to retry." /> : null}
      {query.data && query.data.length === 0 ? (
        <EmptyState title="No hospitals found" subtitle="Try a different search." />
      ) : null}
    </View>
  );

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

      <FlatList
        data={query.data ?? []}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        ListHeaderComponent={header}
        contentContainerStyle={styles.listContent}
        onRefresh={() => query.refetch()}
        refreshing={query.isFetching}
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
  brand: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  brandText: { fontSize: 22, fontWeight: '800', letterSpacing: -0.2 },

  listContent: { padding: 20, paddingBottom: 32 },

  hero: { padding: 20, overflow: 'hidden', marginBottom: 20 },
  heroWatermark: { position: 'absolute', top: -50, right: -40, opacity: 0.12 },
  heroTitle: { fontSize: 26, fontWeight: '800', letterSpacing: -0.3 },
  heroSub: { fontSize: 14, lineHeight: 20, marginTop: 6, marginBottom: 16, opacity: 0.9 },
  search: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 14, minHeight: 52 },
  searchInput: { flex: 1, fontSize: 15, paddingVertical: 8 },

  sectionTitle: { fontSize: 20, fontWeight: '800', marginBottom: 12 },

  card: { borderWidth: 1, padding: 16, marginBottom: 12 },
  cardTop: { flexDirection: 'row', gap: 14, marginBottom: 14 },
  iconBlock: { width: 56, height: 56, alignItems: 'center', justifyContent: 'center' },
  flex: { flex: 1 },
  titleRow: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 },
  clinicName: { flex: 1, fontSize: 18, fontWeight: '800', letterSpacing: -0.2 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 8 },
  metaText: { flex: 1, fontSize: 13, fontWeight: '600' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 },
  serviceTag: { paddingVertical: 6, paddingHorizontal: 12 },
  serviceTagText: { fontSize: 13, fontWeight: '700' },
  cardCta: {},
});
