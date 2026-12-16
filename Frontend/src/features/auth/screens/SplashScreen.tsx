import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Icon } from '../../../components';
import { useTheme } from '../../../theme';
import type { AuthStackParamList } from '../../../navigation';

type Props = NativeStackScreenProps<AuthStackParamList, 'Splash'>;

export function SplashScreen({ navigation }: Props): React.JSX.Element {
  const theme = useTheme();
  const c = theme.colors;
  useEffect(() => {
    const timer = setTimeout(() => navigation.replace('Onboarding'), 1200);
    return () => clearTimeout(timer);
  }, [navigation]);

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: c.background }]}>
      <View style={styles.spacer} />

      <View style={styles.center}>
        <View style={[styles.logoBadge, { backgroundColor: c.accent }]}>
          <Icon name="medical-services" size={44} color={c.primary} />
        </View>
        <Text style={[styles.brand, { color: c.primary }]}>MyTurn</Text>
        <Text style={[styles.tagline, { color: c.muted }]}>PRECISION HEALTHCARE</Text>
      </View>

      <View style={styles.footer}>
        <View style={[styles.rule, { backgroundColor: c.primary }]} />
        <Text style={[styles.status, { color: c.muted }]}>Secure Connection Established</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, paddingHorizontal: 24 },
  spacer: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  logoBadge: {
    width: 96,
    height: 96,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  brand: { fontSize: 40, fontWeight: '800', letterSpacing: -0.5 },
  tagline: { fontSize: 14, fontWeight: '700', letterSpacing: 3, marginTop: 8 },
  footer: { flex: 1, justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 24 },
  rule: { width: 160, height: 3, borderRadius: 2, marginBottom: 20 },
  status: { fontSize: 15, fontWeight: '500' },
});
