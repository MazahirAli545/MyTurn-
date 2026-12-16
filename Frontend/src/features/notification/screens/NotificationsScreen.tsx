import React, { useMemo } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  EmptyState,
  Icon,
  LoadingOverlay,
  StatusBanner,
  type IconName,
} from '../../../components';
import { useTheme } from '../../../theme';
import { listNotifications, markAllRead } from '../../../api/services/notifications.api';
import type { NotificationDto } from '../../../api/types';

type TierMeta = { icon: IconName; title: string; desc: string };

const TIER_META: Record<string, TierMeta> = {
  queue_opened: {
    icon: 'event-available',
    title: 'Queue opened',
    desc: 'Your queue is now open. Check in to secure your place in line.',
  },
  approaching: {
    icon: 'hourglass-top',
    title: 'Your turn is approaching',
    desc: 'You are near the front of the queue. Please stay close by.',
  },
  called: {
    icon: 'notifications-active',
    title: "It's your turn",
    desc: 'Please proceed to your station now.',
  },
  missed: {
    icon: 'error-outline',
    title: 'You missed your turn',
    desc: 'You were called but not present. Please contact the front desk.',
  },
};

function tierMeta(tier: string): TierMeta {
  return TIER_META[tier] ?? { icon: 'notifications', title: tier, desc: '' };
}

function relativeTime(iso: string): string {
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return '';
  const minutes = Math.round((Date.now() - then) / 60000);
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  if (days === 1) return 'Yesterday';
  return new Date(iso).toLocaleDateString();
}

function dayGroup(iso: string): string {
  const at = new Date(iso).getTime();
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  if (at >= startOfToday) return 'Today';
  if (at >= startOfToday - 86400000) return 'Yesterday';
  return 'Earlier';
}

type Row =
  | { type: 'header'; key: string; label: string }
  | { type: 'item'; key: string; item: NotificationDto };

export function NotificationsScreen(): React.JSX.Element {
  const theme = useTheme();
  const c = theme.colors;
  const queryClient = useQueryClient();
  const query = useQuery({ queryKey: ['notifications'], queryFn: listNotifications });
  const markRead = useMutation({
    mutationFn: markAllRead,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['notifications'] }),
  });

  const items = query.data ?? [];
  const hasUnread = items.some((n) => n.status !== 'read');

  const rows = useMemo<Row[]>(() => {
    const out: Row[] = [];
    let lastGroup: string | null = null;
    for (const item of items) {
      const group = dayGroup(item.createdAt);
      if (group !== lastGroup) {
        out.push({ type: 'header', key: `header-${group}`, label: group });
        lastGroup = group;
      }
      out.push({ type: 'item', key: item.id, item });
    }
    return out;
  }, [query.data]);

  function renderNotification(item: NotificationDto): React.JSX.Element {
    const meta = tierMeta(item.tier);
    const unread = item.status !== 'read';
    return (
      <View
        style={[
          styles.notifCard,
          {
            backgroundColor: c.surface,
            borderColor: c.border,
            borderRadius: theme.radius.lg,
            opacity: unread ? 1 : 0.72,
          },
        ]}
      >
        {unread ? <View style={[styles.accentBar, { backgroundColor: c.primary }]} /> : null}
        <View style={[styles.iconTile, { backgroundColor: c.accent, borderRadius: theme.radius.md }]}>
          <Icon name={meta.icon} size={24} color={c.primary} />
        </View>
        <View style={styles.notifBody}>
          <View style={styles.notifTop}>
            <Text style={[styles.notifTitle, { color: c.text }]} numberOfLines={2}>
              {meta.title}
            </Text>
            <Text style={[styles.notifTime, { color: c.muted }]}>{relativeTime(item.createdAt)}</Text>
          </View>
          {meta.desc ? (
            <Text style={[styles.notifDesc, { color: c.muted }]}>{meta.desc}</Text>
          ) : null}
        </View>
      </View>
    );
  }

  function renderItem({ item: row }: { item: Row }): React.JSX.Element {
    if (row.type === 'header') {
      return <Text style={[styles.groupLabel, { color: c.muted }]}>{row.label.toUpperCase()}</Text>;
    }
    return renderNotification(row.item);
  }

  const header = (
    <View>
      <View style={styles.titleRow}>
        <View style={styles.flex}>
          <Text style={[styles.h1, { color: c.text }]}>Notifications</Text>
          <Text style={[styles.subtitle, { color: c.muted }]}>
            Stay updated on your clinic journey, queue status, and upcoming appointments.
          </Text>
        </View>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Mark all notifications as read"
        disabled={markRead.isPending || !hasUnread}
        onPress={() => markRead.mutate()}
        style={({ pressed }) => [styles.markAll, pressed ? { opacity: 0.6 } : null]}
      >
        <Icon name="done-all" size={18} color={hasUnread ? c.primary : c.muted} />
        <Text style={[styles.markAllText, { color: hasUnread ? c.primary : c.muted }]}>
          {markRead.isPending ? 'Marking…' : 'Mark all read'}
        </Text>
      </Pressable>

      {query.isLoading ? <LoadingOverlay label="Loading alerts" /> : null}
      {query.isError ? (
        <StatusBanner tone="error" message="Could not load alerts. Pull to retry." />
      ) : null}
    </View>
  );

  const footer =
    items.length > 0 ? (
      <View style={[styles.tipCard, { backgroundColor: c.surface, borderColor: c.border, borderRadius: theme.radius.lg }]}>
        <Text style={[styles.tipTitle, { color: c.text }]}>Did you know?</Text>
        <View style={[styles.tipBanner, { backgroundColor: c.accent, borderRadius: theme.radius.md }]}>
          <Icon name="lightbulb" size={30} color={c.primary} />
        </View>
        <Text style={[styles.tipText, { color: c.muted }]}>
          You can check in remotely up to 15 minutes before your scheduled appointment time to save
          time at the front desk.
        </Text>
      </View>
    ) : null;

  return (
    <SafeAreaView edges={['top']} style={[styles.safe, { backgroundColor: c.background }]}>
      {/* Branded top app bar */}
      <View style={[styles.appbar, { borderBottomColor: c.border, backgroundColor: c.background }]}>
        <View style={styles.brand}>
          <Icon name="medical-services" size={26} color={c.primary} />
          <Text style={[styles.brandText, { color: c.primary }]}>MyTurn</Text>
        </View>
        <View style={styles.bellWrap}>
          <Icon name="notifications" size={24} color={c.muted} />
          {hasUnread ? <View style={[styles.bellDot, { backgroundColor: c.error, borderColor: c.background }]} /> : null}
        </View>
      </View>

      <FlatList
        data={rows}
        keyExtractor={(row) => row.key}
        renderItem={renderItem}
        ListHeaderComponent={header}
        ListFooterComponent={footer}
        ListEmptyComponent={
          !query.isLoading && !query.isError ? (
            <EmptyState title="You're all caught up" subtitle="New alerts will appear here." />
          ) : null
        }
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        onRefresh={() => query.refetch()}
        refreshing={query.isFetching}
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
  bellWrap: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  bellDot: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 9,
    height: 9,
    borderRadius: 5,
    borderWidth: 1.5,
  },

  listContent: { padding: 20, paddingBottom: 32 },
  flex: { flex: 1 },
  titleRow: { flexDirection: 'row', alignItems: 'flex-start' },
  h1: { fontSize: 28, fontWeight: '800', letterSpacing: -0.3 },
  subtitle: { fontSize: 15, marginTop: 4, lineHeight: 21 },
  markAll: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    minHeight: 44,
  },
  markAllText: { fontSize: 14, fontWeight: '800' },

  groupLabel: { fontSize: 12, fontWeight: '800', letterSpacing: 1, marginTop: 14, marginBottom: 8 },

  notifCard: {
    flexDirection: 'row',
    gap: 14,
    borderWidth: 1,
    padding: 16,
    paddingLeft: 18,
    marginBottom: 12,
    overflow: 'hidden',
  },
  accentBar: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 5 },
  iconTile: { width: 52, height: 52, alignItems: 'center', justifyContent: 'center' },
  notifBody: { flex: 1, gap: 6 },
  notifTop: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 },
  notifTitle: { flex: 1, fontSize: 17, fontWeight: '800' },
  notifTime: { fontSize: 12, fontWeight: '600' },
  notifDesc: { fontSize: 14, lineHeight: 20 },

  tipCard: { borderWidth: 1, padding: 16, marginTop: 8 },
  tipTitle: { fontSize: 18, fontWeight: '800', marginBottom: 12 },
  tipBanner: { height: 90, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  tipText: { fontSize: 14, lineHeight: 20 },
});
