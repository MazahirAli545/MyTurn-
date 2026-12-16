import React from 'react';
import { Provider as ReduxProvider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { store, persistor } from '../store';
import { QueryProvider } from '../query';
import { ThemeProvider } from '../theme';

// Composes the app-wide providers: Redux + Persist, TanStack Query, theme, safe area.
export function AppProviders({ children }: { children: React.ReactNode }): React.JSX.Element {
  return (
    <ReduxProvider store={store}>
      <PersistGate loading={null} persistor={persistor}>
        <QueryProvider>
          <SafeAreaProvider>
            <ThemeProvider>{children}</ThemeProvider>
          </SafeAreaProvider>
        </QueryProvider>
      </PersistGate>
    </ReduxProvider>
  );
}
