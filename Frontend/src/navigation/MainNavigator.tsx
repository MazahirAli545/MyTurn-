import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type { MainStackParamList } from './types';
import { MainTabNavigator } from './MainTabNavigator';
import { HospitalSelectionScreen, HospitalProfileScreen } from '../features/clinic';
import { DoctorSelectionScreen, DoctorStatusScreen } from '../features/doctor';
import { AppointmentBookingScreen, AppointmentConfirmationScreen } from '../features/appointment';
import { LiveQueueScreen, QueueDetailsScreen } from '../features/queue';
import { SettingsScreen } from '../features/settings';
import { AboutScreen, HelpSupportScreen, PrivacyPolicyScreen, TermsScreen } from '../features/support';

const Stack = createNativeStackNavigator<MainStackParamList>();

// Authenticated stack: the tab app plus the booking flow and detail screens.
export function MainNavigator(): React.JSX.Element {
  return (
    <Stack.Navigator>
      <Stack.Screen name="Tabs" component={MainTabNavigator} options={{ headerShown: false }} />
      <Stack.Screen name="HospitalSelection" component={HospitalSelectionScreen} options={{ title: 'Browse hospitals' }} />
      <Stack.Screen name="HospitalProfile" component={HospitalProfileScreen} options={{ title: 'Hospital' }} />
      <Stack.Screen name="DoctorSelection" component={DoctorSelectionScreen} options={{ title: 'Select doctor' }} />
      <Stack.Screen name="AppointmentBooking" component={AppointmentBookingScreen} options={{ title: 'Book' }} />
      <Stack.Screen
        name="AppointmentConfirmation"
        component={AppointmentConfirmationScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen name="LiveQueue" component={LiveQueueScreen} options={{ title: 'Live queue' }} />
      <Stack.Screen name="QueueDetails" component={QueueDetailsScreen} options={{ title: 'Queue details' }} />
      <Stack.Screen name="DoctorStatus" component={DoctorStatusScreen} options={{ title: 'Doctor status' }} />
      <Stack.Screen name="Settings" component={SettingsScreen} options={{ title: 'Settings' }} />
      <Stack.Screen name="HelpSupport" component={HelpSupportScreen} options={{ title: 'Help & Support' }} />
      <Stack.Screen name="Privacy" component={PrivacyPolicyScreen} options={{ title: 'Privacy Policy' }} />
      <Stack.Screen name="Terms" component={TermsScreen} options={{ title: 'Terms' }} />
      <Stack.Screen name="About" component={AboutScreen} options={{ title: 'About' }} />
    </Stack.Navigator>
  );
}
