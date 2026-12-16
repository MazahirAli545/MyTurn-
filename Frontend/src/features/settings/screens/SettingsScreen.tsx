import React from 'react';
import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Card, Icon, LoadingOverlay, ScreenContainer, StatusBanner, type IconName } from '../../../components';
import { useTheme } from '../../../theme';
import { getSettings, updateSettings } from '../../../api/services/settings.api';
import type { AppSettingsDto } from '../../../api/types';

const THEME_OPTIONS: { value: AppSettingsDto['theme']; label: string; icon: IconName }[] = [
  { value: 'system', label: 'System', icon: 'settings-suggest' },
  { value: 'light', label: 'Light Mode', icon: 'light-mode' },
  { value: 'dark', label: 'Dark Mode', icon: 'dark-mode' },
];

export function SettingsScreen(): React.JSX.Element {
  const theme = useTheme();
  const c = theme.colors;
  const queryClient = useQueryClient();
  const query = useQuery({ queryKey: ['settings'], queryFn: getSettings });
  const mutation = useMutation({
    mutationFn: (input: Partial<AppSettingsDto>) => updateSettings(input),
    onSuccess: (data) => queryClient.setQueryData(['settings'], data),
  });

  const settings = query.data;

  return (
    <ScreenContainer scroll>
      <Text style={[styles.title, { color: c.text }]}>Settings</Text>
      <Text style={[styles.subtitle, { color: c.muted }]}>
        Personalise how MyTurn looks and keeps you informed.
      </Text>

      {query.isLoading ? <LoadingOverlay label="Loading settings" /> : null}
      {query.isError ? <StatusBanner tone="error" message="Could not load settings." /> : null}

      {settings ? (
        <>
          {/* Appearance */}
          <Card>
            <View style={styles.cardTitleRow}>
              <Icon name="palette" size={22} color={c.primary} />
              <Text style={[styles.cardTitle, { color: c.text }]}>Appearance</Text>
            </View>
            <Text style={[styles.cardDesc, { color: c.muted }]}>
              Choose how MyTurn looks for you. Customize the theme to reduce eye strain.
            </Text>
            <View style={styles.themeGrid}>
              {THEME_OPTIONS.map((option) => {
                const active = settings.theme === option.value;
                return (
                  <Pressable
                    key={option.value}
                    accessibilityRole="button"
                    accessibilityState={{ selected: active }}
                    onPress={() => mutation.mutate({ theme: option.value })}
                    style={[
                      styles.themeTile,
                      {
                        backgroundColor: active ? c.accent : c.surface,
                        borderColor: active ? c.primary : c.border,
                        borderRadius: theme.radius.md,
                      },
                    ]}
                  >
                    {active ? (
                      <View style={styles.themeCheck}>
                        <Icon name="check-circle" size={18} color={c.primary} />
                      </View>
                    ) : null}
                    <Icon name={option.icon} size={30} color={active ? c.primary : c.muted} />
                    <Text style={[styles.themeLabel, { color: active ? c.secondary : c.muted }]}>
                      {option.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </Card>

          {/* Preferences */}
          <Card>
            <View style={styles.cardTitleRow}>
              <Icon name="notifications-active" size={22} color={c.primary} />
              <Text style={[styles.cardTitle, { color: c.text }]}>Preferences</Text>
            </View>

            <View style={[styles.prefRow, { borderBottomColor: c.border }]}>
              <View style={[styles.prefIcon, { backgroundColor: c.accent }]}>
                <Icon name="notifications" size={22} color={c.primary} />
              </View>
              <View style={styles.prefText}>
                <Text style={[styles.prefTitle, { color: c.text }]}>Notifications</Text>
                <Text style={[styles.prefSub, { color: c.muted }]}>
                  Real-time alerts about your queue and appointments.
                </Text>
              </View>
              <Switch
                value={settings.notificationsEnabled}
                onValueChange={(value) => mutation.mutate({ notificationsEnabled: value })}
                trackColor={{ true: c.primary, false: c.border }}
                thumbColor={c.surface}
              />
            </View>

            <View style={styles.prefRowLast}>
              <View style={[styles.prefIcon, { backgroundColor: c.accent }]}>
                <Icon name="language" size={22} color={c.primary} />
              </View>
              <View style={styles.prefText}>
                <Text style={[styles.prefTitle, { color: c.text }]}>Language</Text>
                <Text style={[styles.prefSub, { color: c.muted }]}>App display language.</Text>
              </View>
              <Text style={[styles.prefValue, { color: c.primary }]}>{settings.locale}</Text>
            </View>
          </Card>
        </>
      ) : null}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 26, fontWeight: '800', letterSpacing: -0.3 },
  subtitle: { fontSize: 14, marginTop: 4, marginBottom: 6, lineHeight: 20 },

  cardTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 },
  cardTitle: { fontSize: 18, fontWeight: '800' },
  cardDesc: { fontSize: 14, lineHeight: 20, marginBottom: 16 },

  themeGrid: { flexDirection: 'row', gap: 10 },
  themeTile: {
    flex: 1,
    borderWidth: 1.5,
    paddingVertical: 20,
    paddingHorizontal: 6,
    alignItems: 'center',
    gap: 10,
    minHeight: 96,
    justifyContent: 'center',
  },
  themeCheck: { position: 'absolute', top: 6, right: 6 },
  themeLabel: { fontSize: 12, fontWeight: '700', textAlign: 'center' },

  prefRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  prefRowLast: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingTop: 14 },
  prefIcon: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  prefText: { flex: 1 },
  prefTitle: { fontSize: 16, fontWeight: '700' },
  prefSub: { fontSize: 13, marginTop: 2, lineHeight: 18 },
  prefValue: { fontSize: 15, fontWeight: '800', textTransform: 'uppercase' },
});
