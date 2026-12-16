import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import type { MainTabParamList } from './types';
import { HomeDashboardScreen } from '../features/queue';
import { TodaysAppointmentScreen } from '../features/appointment';
import { NotificationsScreen } from '../features/notification';
import { ProfileScreen } from '../features/profile';
import { Icon, type IconName } from '../components';
import { useTheme } from '../theme';

const Tab = createBottomTabNavigator<MainTabParamList>();

const TAB_ICONS: Record<keyof MainTabParamList, IconName> = {
  Home: 'home',
  Appointments: 'event',
  Alerts: 'notifications',
  Profile: 'person',
};

// Bottom-tab navigation (Home, Appointments, Alerts, Profile) per Phase 4.
export function MainTabNavigator(): React.JSX.Element {
  const theme = useTheme();
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.muted,
        tabBarStyle: {
          backgroundColor: theme.colors.surface,
          borderTopColor: theme.colors.border,
          height: 60,
          paddingBottom: 8,
          paddingTop: 6,
        },
        tabBarLabelStyle: { fontSize: 12, fontWeight: '700' },
        tabBarIcon: ({ color, size }) => (
          <Icon name={TAB_ICONS[route.name]} size={size ?? 24} color={color} />
        ),
      })}
    >
      <Tab.Screen name="Home" component={HomeDashboardScreen} options={{ title: 'Home' }} />
      <Tab.Screen name="Appointments" component={TodaysAppointmentScreen} options={{ title: 'Appointments' }} />
      <Tab.Screen name="Alerts" component={NotificationsScreen} options={{ title: 'Alerts' }} />
      <Tab.Screen name="Profile" component={ProfileScreen} options={{ title: 'Profile' }} />
    </Tab.Navigator>
  );
}
