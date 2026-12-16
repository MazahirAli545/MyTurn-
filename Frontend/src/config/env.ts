import { NativeModules, Platform } from 'react-native';

// Environment access. Values are injected at build time; secrets never live here.
// Aligns with the Phase 8 base URL strategy.
export type AppEnvironment = 'development' | 'staging' | 'production';

export interface AppConfig {
  readonly environment: AppEnvironment;
  readonly apiBaseUrl: string;
  readonly socketUrl: string;
}

// Values come from the build-time environment; the fallbacks target staging.
function getDevHost(): string | null {
  const scriptUrl = NativeModules.SourceCode?.scriptURL as string | undefined;
  if (!scriptUrl) {
    return null;
  }
  const match = scriptUrl.match(/^https?:\/\/([^:/]+)(?::\d+)?\//);
  return match?.[1] ?? null;
}

function getDefaultHost(): string {
  if (process.env.API_BASE_URL || process.env.SOCKET_URL) {
    return '10.0.2.2';
  }
  return getDevHost() ?? (Platform.OS === 'android' ? '10.0.2.2' : 'localhost');
}

const defaultHost = getDefaultHost();

export const config: AppConfig = {
  environment: (process.env.APP_ENV as AppEnvironment) ?? 'development',
  apiBaseUrl: process.env.API_BASE_URL ?? `http://${defaultHost}:3000/v1`,
  socketUrl: process.env.SOCKET_URL ?? `http://${defaultHost}:3000`,
};
