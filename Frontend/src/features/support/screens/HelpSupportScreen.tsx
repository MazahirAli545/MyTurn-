import React from 'react';
import { FlatList, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import {
  Card,
  EmptyState,
  Icon,
  LoadingOverlay,
  PrimaryButton,
  ScreenContainer,
  StatusBanner,
  TextField,
  type IconName,
} from '../../../components';
import { useTheme } from '../../../theme';
import { getFaq } from '../../../api/services/support.api';
import type { FaqEntryDto } from '../../../api/types';

const CATEGORIES: { icon: IconName; title: string; subtitle: string }[] = [
  { icon: 'hourglass-top', title: 'Queue Management', subtitle: 'Joining, tracking, and leaving queues efficiently.' },
  { icon: 'event', title: 'Appointments', subtitle: 'Managing your bookings and rescheduling with ease.' },
  { icon: 'shield', title: 'Privacy & Security', subtitle: 'How we handle your medical data and personal info.' },
];

export function HelpSupportScreen(): React.JSX.Element {
  const theme = useTheme();
  const c = theme.colors;
  const query = useQuery({ queryKey: ['faq'], queryFn: getFaq });
  const [search, setSearch] = React.useState('');
  const [expanded, setExpanded] = React.useState<number | null>(null);

  const term = search.trim().toLowerCase();
  const faqs = (query.data ?? []).filter(
    (item) => term.length === 0 || item.question.toLowerCase().includes(term) || item.answer.toLowerCase().includes(term),
  );

  function renderItem({ item, index }: { item: FaqEntryDto; index: number }): React.JSX.Element {
    const open = expanded === index;
    return (
      <Card>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ expanded: open }}
          onPress={() => setExpanded(open ? null : index)}
          style={styles.qRow}
        >
          <Text style={[styles.q, { color: c.text }]}>{item.question}</Text>
          <Icon name={open ? 'expand-less' : 'expand-more'} size={24} color={c.muted} />
        </Pressable>
        {open ? <Text style={[styles.a, { color: c.muted }]}>{item.answer}</Text> : null}
      </Card>
    );
  }

  const header = (
    <View>
      <Text style={[styles.title, { color: c.text }]}>How can we help?</Text>
      <Text style={[styles.subtitle, { color: c.muted }]}>
        Find answers to frequently asked questions about the queue system, bookings, and medical services at MyTurn.
      </Text>

      <TextField label="Search" placeholder="Search for questions..." value={search} onChangeText={setSearch} />

      {CATEGORIES.map((cat) => (
        <Card key={cat.title}>
          <View style={[styles.catIcon, { backgroundColor: c.accent }]}>
            <Icon name={cat.icon} size={24} color={c.primary} />
          </View>
          <Text style={[styles.catTitle, { color: c.text }]}>{cat.title}</Text>
          <Text style={[styles.catSub, { color: c.muted }]}>{cat.subtitle}</Text>
        </Card>
      ))}

      <Text style={[styles.sectionTitle, { color: c.text }]}>Common Questions</Text>

      {query.isLoading ? <LoadingOverlay label="Loading help" /> : null}
      {query.isError ? <StatusBanner tone="error" message="Could not load help content." /> : null}
      {query.data && faqs.length === 0 ? (
        <EmptyState
          title="No matching topics"
          subtitle={term.length > 0 ? 'Try a different search term.' : 'Contact reception for assistance.'}
        />
      ) : null}
    </View>
  );

  const footer = (
    <View style={[styles.helpCard, { backgroundColor: c.primary, borderRadius: theme.radius.lg }]}>
      <Text style={[styles.helpTitle, { color: c.surface }]}>Still need help?</Text>
      <Text style={[styles.helpSub, { color: c.surface }]}>
        Our dedicated support team is available 24/7 to assist with any technical or booking issues.
      </Text>
      <View style={styles.helpBtn}>
        <PrimaryButton
          label="Live Chat"
          icon="chat"
          variant="secondary"
          onPress={() => Linking.openURL('mailto:support@myturn.app?subject=Live%20Chat%20Request')}
        />
      </View>
      <View style={styles.helpBtn}>
        <PrimaryButton
          label="Email Support"
          icon="mail"
          variant="secondary"
          onPress={() => Linking.openURL('mailto:support@myturn.app')}
        />
      </View>
    </View>
  );

  return (
    <ScreenContainer>
      <FlatList
        data={faqs}
        keyExtractor={(_item, index) => String(index)}
        renderItem={renderItem}
        ListHeaderComponent={header}
        ListFooterComponent={footer}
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
  title: { fontSize: 26, fontWeight: '800', letterSpacing: -0.3, textAlign: 'center' },
  subtitle: { fontSize: 14, marginTop: 8, marginBottom: 16, lineHeight: 20, textAlign: 'center' },

  catIcon: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
  catTitle: { fontSize: 16, fontWeight: '800' },
  catSub: { fontSize: 13, marginTop: 4, lineHeight: 18 },

  sectionTitle: { fontSize: 20, fontWeight: '800', marginTop: 20, marginBottom: 4 },

  qRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  q: { fontSize: 15, fontWeight: '700', flex: 1 },
  a: { fontSize: 14, marginTop: 10, lineHeight: 20 },

  helpCard: { padding: 20, marginTop: 20, alignItems: 'center' },
  helpTitle: { fontSize: 20, fontWeight: '800' },
  helpSub: { fontSize: 14, marginTop: 8, marginBottom: 16, lineHeight: 20, textAlign: 'center', opacity: 0.92 },
  helpBtn: { alignSelf: 'stretch', marginTop: 8 },
});
