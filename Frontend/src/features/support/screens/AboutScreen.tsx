import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Card, Icon, ListRow, ScreenContainer, type IconName } from '../../../components';
import { useTheme } from '../../../theme';
import type { MainStackParamList } from '../../../navigation/types';

type AboutNav = NativeStackNavigationProp<MainStackParamList, 'About'>;

const FEATURES: { icon: IconName; label: string }[] = [
  { icon: 'verified-user', label: 'HIPAA Compliant' },
  { icon: 'update', label: 'Real-time Updates' },
  { icon: 'medical-services', label: 'Provider Verified' },
];

const LINKS: { icon: IconName; label: string; route: 'Privacy' | 'Terms' | 'HelpSupport' }[] = [
  { icon: 'description', label: 'Privacy Policy', route: 'Privacy' },
  { icon: 'gavel', label: 'Terms of Service', route: 'Terms' },
  { icon: 'support-agent', label: 'Contact Support', route: 'HelpSupport' },
];

export function AboutScreen(): React.JSX.Element {
  const theme = useTheme();
  const c = theme.colors;
  const navigation = useNavigation<AboutNav>();

  return (
    <ScreenContainer scroll>
      {/* Brand mark */}
      <View style={styles.brandWrap}>
        <View style={[styles.brandMark, { backgroundColor: c.primary, borderRadius: theme.radius.xl }]}>
          <Icon name="medical-services" size={40} color={c.surface} />
        </View>
        <Text style={[styles.brand, { color: c.text }]}>About MyTurn</Text>
        <Text style={[styles.version, { color: c.primary }]}>VERSION 0.1.0</Text>
      </View>

      {/* Mission */}
      <Card>
        <View style={[styles.missionIcon, { backgroundColor: c.accent }]}>
          <Icon name="speed" size={26} color={c.primary} />
        </View>
        <Text style={[styles.missionTitle, { color: c.text }]}>Our Mission</Text>
        <Text style={[styles.missionBody, { color: c.muted }]}>
          Arrive at the right time, not the wrong place. MyTurn helps you save time with precision healthcare
          queuing, reducing administrative friction and wait times in modern medical environments.
        </Text>
      </Card>

      {/* Feature list */}
      <Card>
        {FEATURES.map((feature, index) => (
          <View
            key={feature.label}
            style={[
              styles.featureRow,
              index < FEATURES.length - 1 ? { borderBottomWidth: 1, borderBottomColor: c.border } : null,
            ]}
          >
            <View style={[styles.featureIcon, { backgroundColor: c.accent }]}>
              <Icon name={feature.icon} size={20} color={c.primary} />
            </View>
            <Text style={[styles.featureLabel, { color: c.text }]}>{feature.label}</Text>
          </View>
        ))}
      </Card>

      {/* Links */}
      {LINKS.map((link) => (
        <ListRow
          key={link.label}
          title={link.label}
          onPress={() => navigation.navigate(link.route)}
          trailing={<Icon name="chevron-right" size={22} color={c.muted} />}
        />
      ))}

      <Text style={[styles.copyright, { color: c.muted }]}>
        © 2024 MyTurn Healthcare Systems. All rights reserved.
      </Text>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  brandWrap: { alignItems: 'center', marginTop: 8, marginBottom: 8 },
  brandMark: { width: 84, height: 84, alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  brand: { fontSize: 28, fontWeight: '800', letterSpacing: -0.3 },
  version: { fontSize: 13, fontWeight: '800', letterSpacing: 2, marginTop: 6 },

  missionIcon: { width: 52, height: 52, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginBottom: 14 },
  missionTitle: { fontSize: 20, fontWeight: '800', marginBottom: 8 },
  missionBody: { fontSize: 15, lineHeight: 22 },

  featureRow: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 14 },
  featureIcon: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  featureLabel: { fontSize: 15, fontWeight: '700' },

  copyright: { fontSize: 12, textAlign: 'center', marginTop: 24, lineHeight: 18 },
});
