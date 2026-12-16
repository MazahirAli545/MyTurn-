import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { linking } from './linking';
import { AuthNavigator } from './AuthNavigator';
import { MainNavigator } from './MainNavigator';
import { useAppSelector } from '../store';

// Root: authenticated users see the tab app + flow screens; others see auth.
export function RootNavigator(): React.JSX.Element {
  const isAuthenticated = useAppSelector((state) => state.session.isAuthenticated);
  return (
    <NavigationContainer linking={linking}>
      {isAuthenticated ? <MainNavigator /> : <AuthNavigator />}
    </NavigationContainer>
  );
}
