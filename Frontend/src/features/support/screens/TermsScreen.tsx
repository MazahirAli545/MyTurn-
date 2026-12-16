import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Card, Icon, PrimaryButton, ScreenContainer, StatusPill } from '../../../components';
import { useTheme } from '../../../theme';
import type { MainStackParamList } from '../../../navigation/types';

type Nav = NativeStackNavigationProp<MainStackParamList, 'Terms'>;

const SECTIONS: { number: string; heading: string; body: string }[] = [
  {
    number: '1',
    heading: 'What MyTurn Is',
    body: 'MyTurn is a live-queue companion that helps you track your place in a clinic queue and arrive at the right time. It does not provide medical advice, diagnosis, or treatment.',
  },
  {
    number: '2',
    heading: 'Wait Times & Queue Position',
    body: 'Estimated waiting times are approximate and depend on clinic activity. Your place in line is managed by the clinic. If connectivity is lost, MyTurn shows your last known status and reconciles when you reconnect.',
  },
  {
    number: '3',
    heading: 'Acceptable Use',
    body: 'By using MyTurn you agree to use the app only for its intended purpose of managing your own queue and appointments.',
  },
];

export function TermsScreen(): React.JSX.Element {
  const theme = useTheme();
  const c = theme.colors;
  const navigation = useNavigation<Nav>();

  return (
    <ScreenContainer scroll>
      <View style={styles.pill}>
        <StatusPill label="Updated July 2024" tone="success" />
      </View>
      <Text style={[styles.title, { color: c.text }]}>Terms of Service</Text>
      <Text style={[styles.intro, { color: c.muted }]}>
        Please read these terms carefully. They explain what MyTurn does and how you agree to use the app.
      </Text>

      {/* Highlight */}
      <View style={[styles.highlight, { backgroundColor: c.accent, borderRadius: theme.radius.lg }]}>
        <View style={[styles.highlightIcon, { backgroundColor: c.surface }]}>
          <Icon name="info" size={24} color={c.primary} />
        </View>
        <Text style={[styles.highlightTitle, { color: c.text }]}>A Queue Companion, Not Medical Advice</Text>
        <Text style={[styles.highlightBody, { color: c.muted }]}>
          MyTurn helps you track and manage your place in line. It does not provide medical advice, diagnosis, or
          treatment.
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
        <Text style={[styles.footerTitle, { color: c.text }]}>Questions about these terms?</Text>
        <Text style={[styles.footerSub, { color: c.muted }]}>
          Our support team is available to help you understand how MyTurn works.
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
  highlightTitle: { fontSize: 16, fontWeight: '800', marginBottom: 6, textAlign: 'center' },
  highlightBody: { fontSize: 14, lineHeight: 20, textAlign: 'center' },

  section: { marginBottom: 20 },
  sectionHeading: { fontSize: 18, fontWeight: '800', marginBottom: 8 },
  sectionBody: { fontSize: 15, lineHeight: 22 },

  footerTitle: { fontSize: 17, fontWeight: '800', textAlign: 'center' },
  footerSub: { fontSize: 14, lineHeight: 20, textAlign: 'center', marginTop: 8, marginBottom: 16 },
});
