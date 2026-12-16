import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Card, Icon, PrimaryButton, ScreenContainer, StatusPill } from '../../../components';
import { useTheme } from '../../../theme';
import type { MainStackParamList } from '../../../navigation/types';

type Nav = NativeStackNavigationProp<MainStackParamList, 'Privacy'>;

const SECTIONS: { number: string; heading: string; body: string }[] = [
  {
    number: '1',
    heading: 'Information We Collect',
    body: 'MyTurn collects only the minimum information needed to manage your place in a clinic queue: your contact details for sign-in and notifications, and your appointment and queue activity. We do not collect medical records or clinical data.',
  },
  {
    number: '2',
    heading: 'Your Data & Your Rights',
    body: 'Your data is encrypted in transit and at rest. Access is limited to your clinic. You can request export or deletion of your personal data at any time; deletion removes your identifying details while preserving anonymized operational metrics.',
  },
  {
    number: '3',
    heading: 'Notifications',
    body: 'Notifications are used only to tell you about your queue and appointments. You control notification permissions from your device settings.',
  },
];

export function PrivacyPolicyScreen(): React.JSX.Element {
  const theme = useTheme();
  const c = theme.colors;
  const navigation = useNavigation<Nav>();

  return (
    <ScreenContainer scroll>
      <View style={styles.pill}>
        <StatusPill label="Updated July 2024" tone="success" />
      </View>
      <Text style={[styles.title, { color: c.text }]}>Privacy Policy</Text>
      <Text style={[styles.intro, { color: c.muted }]}>
        At MyTurn, your health information privacy is our highest priority. This policy outlines how we handle your
        personal data with precision and care.
      </Text>

      {/* Highlight */}
      <View style={[styles.highlight, { backgroundColor: c.accent, borderRadius: theme.radius.lg }]}>
        <View style={[styles.highlightIcon, { backgroundColor: c.surface }]}>
          <Icon name="shield" size={24} color={c.primary} />
        </View>
        <Text style={[styles.highlightTitle, { color: c.text }]}>End-to-End Encryption</Text>
        <Text style={[styles.highlightBody, { color: c.muted }]}>
          Your data is encrypted in transit and at rest, remaining visible only to you and your chosen clinic.
        </Text>
      </View>

      {SECTIONS.map((section) => (
        <View key={section.number} style={styles.section}>
          <Text style={[styles.sectionHeading, { color: c.text }]}>
            {section.number}. {section.heading}
          </Text>
          <Text style={[styles.sectionBody, { color: c.muted }]}>{section.body}</Text>
        </View>
      ))}

      {/* Footer */}
      <Card>
        <Text style={[styles.footerTitle, { color: c.text }]}>Questions about your data?</Text>
        <Text style={[styles.footerSub, { color: c.muted }]}>
          Our support team is available to help you understand how your information is protected.
        </Text>
        <PrimaryButton label="Contact Support" icon="support-agent" onPress={() => navigation.navigate('HelpSupport')} />
      </Card>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  pill: { marginBottom: 12 },
  title: { fontSize: 26, fontWeight: '800', letterSpacing: -0.3 },
  intro: { fontSize: 15, lineHeight: 22, marginTop: 8, marginBottom: 16 },

  highlight: { padding: 18, alignItems: 'center', marginBottom: 20 },
  highlightIcon: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  highlightTitle: { fontSize: 16, fontWeight: '800', marginBottom: 6 },
  highlightBody: { fontSize: 14, lineHeight: 20, textAlign: 'center' },

  section: { marginBottom: 20 },
  sectionHeading: { fontSize: 18, fontWeight: '800', marginBottom: 8 },
  sectionBody: { fontSize: 15, lineHeight: 22 },

  footerTitle: { fontSize: 17, fontWeight: '800', textAlign: 'center' },
  footerSub: { fontSize: 14, lineHeight: 20, textAlign: 'center', marginTop: 8, marginBottom: 16 },
});
