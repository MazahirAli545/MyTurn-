import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Card, Icon, LoadingOverlay, StatusBanner, type IconName } from '../../../components';
import { useTheme } from '../../../theme';
import { getMe, logout } from '../../../api/services/profile.api';
import { SECURE_KEYS, secureStorage } from '../../../storage';
import { useAppDispatch } from '../../../store';
import { resetSession } from '../../../store/slices/sessionSlice';
import type { MainStackParamList } from '../../../navigation/types';

type ProfileNav = NativeStackNavigationProp<MainStackParamList>;

const ROLE_LABEL: Record<string, string> = {
  patient: 'Verified Patient',
  caregiver: 'Verified Caregiver',
  staff: 'Staff Member',
};

export function ProfileScreen(): React.JSX.Element {
  const theme = useTheme();
  const c = theme.colors;
  const dispatch = useAppDispatch();
  const queryClient = useQueryClient();
  const navigation = useNavigation<ProfileNav>();
  const query = useQuery({ queryKey: ['me'], queryFn: getMe });

  async function onSignOut(): Promise<void> {
    try {
      await logout();
    } catch {
      // Best-effort server revoke; local session is always cleared below.
    }
    await secureStorage.remove(SECURE_KEYS.accessToken);
    await secureStorage.remove(SECURE_KEYS.refreshToken);
    queryClient.clear();
    dispatch(resetSession());
  }

  const badge = query.data ? ROLE_LABEL[query.data.role] ?? 'Verified Patient' : null;

  function MenuRow({
    icon,
    label,
    onPress,
  }: {
    icon: IconName;
    label: string;
    onPress: () => void;
  }): React.JSX.Element {
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        onPress={onPress}
        style={({ pressed }) => [
          styles.menuRow,
          {
            backgroundColor: c.surface,
            borderColor: c.border,
            borderRadius: theme.radius.lg,
          },
          pressed ? { opacity: 0.85 } : null,
        ]}
      >
        <View style={styles.menuLeft}>
          <View style={[styles.menuIcon, { backgroundColor: c.accent, borderRadius: theme.radius.md }]}>
            <Icon name={icon} size={22} color={c.primary} />
          </View>
          <Text style={[styles.menuLabel, { color: c.text }]}>{label}</Text>
        </View>
        <Icon name="chevron-right" size={24} color={c.muted} />
      </Pressable>
    );
  }

  return (
    <SafeAreaView edges={['top']} style={[styles.safe, { backgroundColor: c.background }]}>
      {/* Branded top app bar */}
      <View style={[styles.appbar, { borderBottomColor: c.border, backgroundColor: c.background }]}>
        <View style={styles.brand}>
          <Icon name="medical-services" size={26} color={c.primary} />
          <Text style={[styles.brandText, { color: c.primary }]}>MyTurn</Text>
        </View>
        <View style={styles.iconBtn}>
          <Icon name="notifications" size={24} color={c.muted} />
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {query.isLoading ? <LoadingOverlay label="Loading profile" /> : null}
        {query.isError ? <StatusBanner tone="error" message="Could not load your profile." /> : null}

        {/* Profile summary */}
        {query.data ? (
          <Card>
            <View style={styles.summary}>
              <View style={styles.avatarWrap}>
                <View style={[styles.avatarRing, { borderColor: c.accent }]}>
                  <View style={[styles.avatar, { backgroundColor: c.accent }]}>
                    <Icon name="person" size={56} color={c.primary} />
                  </View>
                </View>
                <View style={[styles.editBadge, { backgroundColor: c.primary, borderColor: c.surface }]}>
                  <Icon name="edit" size={16} color={c.surface} />
                </View>
              </View>

              <Text style={[styles.name, { color: c.text }]}>{query.data.displayName ?? 'Your profile'}</Text>
              {badge ? (
                <View style={[styles.roleBadge, { backgroundColor: c.accent }]}>
                  <Text style={[styles.roleBadgeText, { color: c.secondary }]}>{badge}</Text>
                </View>
              ) : null}

              <View style={[styles.divider, { backgroundColor: c.border }]} />

              <View style={styles.contactRow}>
                <Icon name="phone" size={20} color={c.primary} />
                <Text style={[styles.contactText, { color: c.text }]}>{query.data.phone ?? '—'}</Text>
              </View>
              <View style={styles.contactRow}>
                <Icon name="mail" size={20} color={c.primary} />
                <Text style={[styles.contactText, { color: c.text }]}>{query.data.email ?? '—'}</Text>
              </View>
            </View>
          </Card>
        ) : null}

        {/* Preference */}
        <Text style={[styles.sectionLabel, { color: c.primary }]}>PREFERENCE</Text>
        <MenuRow icon="settings" label="Settings" onPress={() => navigation.navigate('Settings')} />
        <MenuRow
          icon="help-outline"
          label="Help & Support"
          onPress={() => navigation.navigate('HelpSupport')}
        />

        {/* Legal & information */}
        <Text style={[styles.sectionLabel, { color: c.primary }]}>LEGAL & INFORMATION</Text>
        <MenuRow icon="shield" label="Privacy Policy" onPress={() => navigation.navigate('Privacy')} />
        <MenuRow icon="description" label="Terms" onPress={() => navigation.navigate('Terms')} />
        <MenuRow icon="info" label="About MyTurn" onPress={() => navigation.navigate('About')} />

        {/* Sign out */}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Sign out"
          onPress={onSignOut}
          style={({ pressed }) => [
            styles.signOut,
            { backgroundColor: c.error, borderRadius: theme.radius.md },
            pressed ? { opacity: 0.9 } : null,
          ]}
        >
          <Icon name="logout" size={20} color={c.surface} />
          <Text style={[styles.signOutText, { color: c.surface }]}>Sign Out</Text>
        </Pressable>

        <Text style={[styles.version, { color: c.muted }]}>App Version 2.4.12 (Production)</Text>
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
  brand: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  brandText: { fontSize: 22, fontWeight: '800', letterSpacing: -0.2 },
  iconBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },

  scroll: { padding: 20, paddingBottom: 32 },

  summary: { alignItems: 'center' },
  avatarWrap: { width: 112, height: 112, marginBottom: 14 },
  avatarRing: {
    width: 112,
    height: 112,
    borderRadius: 56,
    borderWidth: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatar: {
    width: 96,
    height: 96,
    borderRadius: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  editBadge: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: { fontSize: 24, fontWeight: '800', letterSpacing: -0.3 },
  roleBadge: {
    marginTop: 8,
    paddingVertical: 5,
    paddingHorizontal: 12,
    borderRadius: 999,
  },
  roleBadgeText: { fontSize: 13, fontWeight: '800' },
  divider: { height: 1, alignSelf: 'stretch', marginVertical: 16 },
  contactRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginVertical: 5 },
  contactText: { fontSize: 15, fontWeight: '600' },

  sectionLabel: { fontSize: 12, fontWeight: '800', letterSpacing: 1, marginTop: 20, marginBottom: 10 },

  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    padding: 14,
    minHeight: 64,
    marginBottom: 12,
  },
  menuLeft: { flexDirection: 'row', alignItems: 'center', gap: 14, flex: 1 },
  menuIcon: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  menuLabel: { fontSize: 17, fontWeight: '700' },

  signOut: {
    marginTop: 24,
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  signOutText: { fontSize: 16, fontWeight: '800' },
  version: { fontSize: 12, textAlign: 'center', marginTop: 16 },
});
