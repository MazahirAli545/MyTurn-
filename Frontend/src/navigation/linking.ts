import type { LinkingOptions } from '@react-navigation/native';
import type { RootStackParamList } from './types';

// Deep-link foundation. Notifications deep-link to live status (Phase 8/9).
// Concrete routes are added with their features.
export const linking: LinkingOptions<RootStackParamList> = {
  prefixes: ['myturn://', 'https://app.myturn.app'],
  config: { screens: { Auth: 'auth', Main: 'main' } },
};
