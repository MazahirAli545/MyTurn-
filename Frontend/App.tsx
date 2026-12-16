import React from 'react';
import { AppProviders } from './src/app/AppProviders';
import { RootNavigator } from './src/navigation';

/**
 * MyTurn root component. Wires app-wide providers and the root navigator.
 * Screens are placeholders in the foundation phase; no business logic here.
 */
export default function App(): React.JSX.Element {
  return (
    <AppProviders>
      <RootNavigator />
    </AppProviders>
  );
}
