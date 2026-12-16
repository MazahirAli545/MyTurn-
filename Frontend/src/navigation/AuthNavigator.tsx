import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type { AuthStackParamList } from './types';
import {
  LoginScreen,
  OnboardingScreen,
  OtpVerificationScreen,
  SplashScreen,
} from '../features/auth';

const Stack = createNativeStackNavigator<AuthStackParamList>();

// Auth flow: Splash -> Onboarding -> Login -> OTP (Phase 4).
export function AuthNavigator(): React.JSX.Element {
  return (
    <Stack.Navigator initialRouteName="Splash" screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Splash" component={SplashScreen} />
      <Stack.Screen name="Onboarding" component={OnboardingScreen} />
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="OtpVerification" component={OtpVerificationScreen} />
    </Stack.Navigator>
  );
}
